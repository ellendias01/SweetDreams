import React, { createContext, useContext, useState } from 'react';
import { trackEvent } from '../src/services/analyticsService';
const AnalyticsContext = createContext();

export const useAnalytics = () => {
  return useContext(AnalyticsContext);
};

export const AnalyticsProvider = ({ children }) => {
  const [metrics, setMetrics] = useState({
    pageViews: {},
    renderTimes: {},
    buttonClicks: {}
  });

  const trackPageView = (pageName) => {
    trackEvent('page_view', pageName, 1);
    setMetrics(prev => ({
      ...prev,
      pageViews: {
        ...prev.pageViews,
        [pageName]: (prev.pageViews[pageName] || 0) + 1
      }
    }));
  };

  const trackRenderTime = (pageName, time) => {
    trackEvent('render_time', pageName, time);
    setMetrics(prev => ({
      ...prev,
      renderTimes: {
        ...prev.renderTimes,
        [pageName]: time
      }
    }));
  };

  const trackButtonClick = (buttonName) => {
    trackEvent('button_click', buttonName, 1);
    setMetrics(prev => ({
      ...prev,
      buttonClicks: {
        ...prev.buttonClicks,
        [buttonName]: (prev.buttonClicks[buttonName] || 0) + 1
      }
    }));
  };

  const value = {
    metrics,
    trackPageView,
    trackRenderTime,
    trackButtonClick
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};