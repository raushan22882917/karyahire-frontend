
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { Toaster } from '@/components/ui/toaster';

import Navigation from '@/components/Navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import RoleBasedRoute from '@/components/RoleBasedRoute';
import DashboardRedirect from '@/components/DashboardRedirect';
import Index from '@/pages/Index';
import Home from '@/pages/Home';
import Jobs from '@/pages/Jobs';
import Projects from '@/pages/Projects';
import Contact from '@/pages/Contact';
import Auth from '@/pages/Auth';
import Dashboard from '@/pages/Dashboard';
import RecruiterDashboard from '@/pages/RecruiterDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import Settings from '@/pages/Settings';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';
import Internship from '@/pages/internship';
import RemoteJobs from '@/pages/remote';
import TestQuestions from '@/pages/TestQuestions';

import TakeTest from '@/pages/TakeTest';
import TestResultsPage from '@/pages/TestResultsPage';


import Mentor from '@/pages/Mentor';

import CompanyProfile from '@/pages/CompanyProfile';

import EditProfile from '@/pages/EditProfile';
import ViewApplicants from '@/pages/ViewApplicants';
import Services from '@/pages/Services';
import ScheduleInterview from '@/pages/ScheduleInterview';
import SavedCandidates from '@/pages/SavedCandidates';
import PostJob from '@/pages/PostJob';
import ManageJobs from '@/pages/ManageJobs';
import HiringProcess from '@/pages/HiringProcess';
import Team from '@/pages/Team';
import ResumeTemplate from '@/pages/ResumeTemplate';
import JobDetail from '@/pages/JobDetail';
import InternshipDetail from '@/pages/InternshipDetail';
import JobCategories from '@/pages/JobCategories';
import NotFound from '@/pages/NotFound';
import AIInsights from './pages/AIInsights';
import CreateTest from '@/pages/CreateTest';
import Chat from '@/pages/Chat';
import RecruiterChat from '@/pages/RecruiterChat';
import Subscribe from '@/pages/suscription/Suscribe';
import FAQ from '@/pages/FAQ';
import News from '@/pages/News';
import CompanyQuestions from '@/pages/CompanyQuestions';
import Notifications from '@/pages/Notifications';
import UserAssessments from '@/pages/UserAssessments';
import FanFact from '@/pages/FanFact';
import BulkResumeAnalysisPage from '@/pages/BulkResumeAnalysisPage';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
              <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/internship" element={<ProtectedRoute><Internship /></ProtectedRoute>} />
              <Route path="/remote" element={<ProtectedRoute><RemoteJobs /></ProtectedRoute>} />
              
              <Route path="/dashboard" element={
                <RoleBasedRoute allowedRoles={['candidate']}>
                  <Dashboard />
                </RoleBasedRoute>
              } />
              <Route path="/recruiter-dashboard" element={
                <RoleBasedRoute allowedRoles={['recruiter']}>
                  <RecruiterDashboard />
                </RoleBasedRoute>
              } />
              
              <Route path="/admin-dashboard" element={
                <RoleBasedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </RoleBasedRoute>
              } />
              <Route path="/auto-dashboard" element={<DashboardRedirect />} />
              <Route path="/hiring-process" element={
                <RoleBasedRoute allowedRoles={['recruiter']}>
                  <HiringProcess />
                </RoleBasedRoute>
              } />

<Route path="/ai-insights" element={
                <ProtectedRoute>
                  <AIInsights />
                </ProtectedRoute>
              } />

              <Route path="/user-settings" element={
                  <Settings />
              } />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
             
              <Route path="/test-questions" element={
                <ProtectedRoute>
                  <TestQuestions />
                </ProtectedRoute>
              } />
              <Route path="/create-test" element={
                <ProtectedRoute>
                  <CreateTest />
                </ProtectedRoute>
              } />
              <Route path="/take-test/:testId" element={
                <ProtectedRoute>
                  <TakeTest />
                </ProtectedRoute>
              } />
              <Route path="/test-results/:attemptId" element={
                <ProtectedRoute>
                  <TestResultsPage />
                </ProtectedRoute>
              } />

              <Route path="/user-assessments" element={
                <ProtectedRoute>
                  <UserAssessments />
                </ProtectedRoute>
              } />

              <Route path="/mentor" element={<ProtectedRoute><Mentor /></ProtectedRoute>} />
              <Route path="/services" element={<ProtectedRoute><Services /></ProtectedRoute>} />
              <Route path="/team" element={<Team />} />
              <Route path="/resume-template" element={<ProtectedRoute><ResumeTemplate /></ProtectedRoute>} />
              <Route path="/job/:jobId" element={<ProtectedRoute><JobDetail /></ProtectedRoute>} />
              <Route path="/internship/:internshipId" element={<ProtectedRoute><InternshipDetail /></ProtectedRoute>} />
              <Route path="/job-categories" element={<ProtectedRoute><JobCategories /></ProtectedRoute>} />
              <Route path="/company-profile" element={<ProtectedRoute><CompanyProfile /></ProtectedRoute>} />
              
              <Route path="/edit-profile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
              <Route path="/view-applicants" element={<RoleBasedRoute allowedRoles={['recruiter']}><ViewApplicants /></RoleBasedRoute>} />
              <Route path="/view-applicants/:jobId" element={<RoleBasedRoute allowedRoles={['recruiter']}><ViewApplicants /></RoleBasedRoute>} />
              <Route path="/schedule-interview" element={<RoleBasedRoute allowedRoles={['recruiter']}><ScheduleInterview /></RoleBasedRoute>} />
              <Route path="/saved-candidates" element={<RoleBasedRoute allowedRoles={['recruiter']}><SavedCandidates /></RoleBasedRoute>} />
              <Route path="/post-job" element={<RoleBasedRoute allowedRoles={['recruiter']}><PostJob /></RoleBasedRoute>} />
              <Route path="/manage-jobs" element={<RoleBasedRoute allowedRoles={['recruiter']}><ManageJobs /></RoleBasedRoute>} />
              <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
              <Route path="/company-questions" element={<RoleBasedRoute allowedRoles={['candidate']}><CompanyQuestions /></RoleBasedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
              <Route path="/recruiter-chat" element={<RoleBasedRoute allowedRoles={['recruiter']}><RecruiterChat /></RoleBasedRoute>} />
              <Route path="/subscribe" element={
                <RoleBasedRoute allowedRoles={['recruiter']}>
                  <Subscribe />
                </RoleBasedRoute>
              } />
             
              <Route path="/faq" element={<ProtectedRoute><FAQ /></ProtectedRoute>} />
              <Route path="/news" element={<ProtectedRoute><News /></ProtectedRoute>} />
              <Route path="/bulk-resume-analysis" element={
                <RoleBasedRoute allowedRoles={['recruiter']}>
                  <BulkResumeAnalysisPage />
                </RoleBasedRoute>
              } />
              <Route path="/fan-facts" element={<ProtectedRoute><FanFact /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Toaster />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
