import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import LogInteractionScreen from './components/LogInteractionScreen/LogInteractionScreen';
import InteractionsHistoryScreen from './components/InteractionsHistoryScreen/InteractionsHistoryScreen';
import Toast from './components/common/Toast';

export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<LogInteractionScreen />} />
        <Route path="/history" element={<InteractionsHistoryScreen />} />
      </Routes>
      <Toast />
    </Router>
  );
}
