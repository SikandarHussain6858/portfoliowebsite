// tracker.js
import { db } from './firebase-config.js';
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

// 1. Generate or Retrieve Unique User ID (localStorage)
function getUserId() {
  let userId = localStorage.getItem('sikandar_portfolio_user_id');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    localStorage.setItem('sikandar_portfolio_user_id', userId);
  }
  return userId;
}

const userId = getUserId();
const sessionId = 'session_' + Math.random().toString(36).substr(2, 9);
const pagePath = window.location.pathname || "/";
const pageTitle = document.title;

// Tracking Data Object
const trackingData = {
  userId: userId,
  sessionId: sessionId,
  pagePath: pagePath,
  pageTitle: pageTitle,
  userAgent: navigator.userAgent,
  startTime: Date.now(),
  maxScrollDepth: 0,
  sectionTimeSpent: {}, // { "section-id": ms }
};

// 2. Track Max Scroll Depth
window.addEventListener('scroll', () => {
  const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const currentScroll = window.scrollY;
  if (scrollHeight > 0) {
    const scrollPercent = Math.round((currentScroll / scrollHeight) * 100);
    if (scrollPercent > trackingData.maxScrollDepth) {
      trackingData.maxScrollDepth = scrollPercent;
    }
  }
});

// 3. Track Time Spent on Sections
const sectionTimers = {};
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    // Prefer ID, otherwise use class name or tag name as identifier
    let sectionId = entry.target.id;
    if (!sectionId) {
        sectionId = entry.target.classList.length > 0 ? entry.target.classList[0] : entry.target.tagName.toLowerCase();
    }
    
    if (entry.isIntersecting) {
      // Started looking at this section
      sectionTimers[sectionId] = Date.now();
    } else {
      // Stopped looking at this section
      if (sectionTimers[sectionId]) {
        const timeSpent = Date.now() - sectionTimers[sectionId];
        
        // Add to total time spent for this section
        if (!trackingData.sectionTimeSpent[sectionId]) {
          trackingData.sectionTimeSpent[sectionId] = 0;
        }
        trackingData.sectionTimeSpent[sectionId] += timeSpent;
        
        delete sectionTimers[sectionId];
      }
    }
  });
}, { threshold: 0.5 }); // Trigger when at least 50% of the section is visible

// Observe all sections and main elements
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('section, header, footer').forEach(el => {
    observer.observe(el);
  });
});

// 4. Send Data to Firebase
async function sendAnalyticsData() {
    // Process any active timers before sending
    for (const [sectionId, startTime] of Object.entries(sectionTimers)) {
        const timeSpent = Date.now() - startTime;
        if (!trackingData.sectionTimeSpent[sectionId]) {
            trackingData.sectionTimeSpent[sectionId] = 0;
        }
        trackingData.sectionTimeSpent[sectionId] += timeSpent;
        delete sectionTimers[sectionId];
    }
    
    // Convert ms to seconds for readability in DB
    const readableSectionTime = {};
    for (const [key, value] of Object.entries(trackingData.sectionTimeSpent)) {
        readableSectionTime[key] = parseFloat((value / 1000).toFixed(2));
    }
    
    const durationSeconds = parseFloat(((Date.now() - trackingData.startTime) / 1000).toFixed(2));

    try {
        if(db) {
            await addDoc(collection(db, "page_views"), {
                userId: trackingData.userId,
                sessionId: trackingData.sessionId,
                pagePath: trackingData.pagePath,
                pageTitle: trackingData.pageTitle,
                userAgent: trackingData.userAgent,
                durationSeconds: durationSeconds,
                maxScrollDepthPercentage: trackingData.maxScrollDepth,
                sectionTimeSpentSeconds: readableSectionTime,
                timestamp: serverTimestamp()
            });
            console.log("Analytics data sent to Firebase.");
        }
    } catch (e) {
        console.error("Error adding analytics document: ", e);
    }
}

// Send data when user leaves the page or tab becomes hidden
let hasSent = false;
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && !hasSent) {
        sendAnalyticsData();
        // Note: For SPAs this would be reset on navigation, but this is a multi-page site.
    }
});
