import { createBrowserRouter, Navigate } from 'react-router-dom'
import BaseLayout from '@/core/layouts/BaseLayout'
import RequireAuth from '@/features/auth/components/RequireAuth'
import HeaderCarousel from '@/features/job/components/HeaderCarousel'
import HomePage from '@/features/job/views/HomePage'
import JobDetailPage from '@/features/job/views/JobDetailPage'
import MyPublishPage from '@/features/job/views/MyPublishPage'
import MyApplyPage from '@/features/job/views/MyApplyPage'
import ResumePage from '@/features/resume/views/ResumePage'
import ResumeListPage from '@/features/resume/views/ResumeListPage'
import InterviewPage from '@/features/interview/views/InterviewPage'
import InterviewReportPage from '@/features/interview/views/InterviewReportPage'
import ForbiddenPage from '@/features/error/views/ForbiddenPage'
import ServerErrorPage from '@/features/error/views/ServerErrorPage'
import NotFoundPage from '@/features/error/views/NotFoundPage'

const withLayout = (element: React.ReactNode, showCarousel?: boolean) => (
  <BaseLayout header={showCarousel ? <HeaderCarousel /> : undefined}>{element}</BaseLayout>
)

const withHomeLayout = (element: React.ReactNode) => withLayout(element, true)

export const router = createBrowserRouter([
  {
    path: '/',
    element: withHomeLayout(<HomePage />),
  },
  {
    path: '/home',
    element: <Navigate to="/" replace />,
  },
  {
    path: '/index',
    element: <Navigate to="/" replace />,
  },
  {
    path: '/job/:id/detail',
    element: withLayout(<JobDetailPage />),
  },
  {
    path: '/job/create',
    element: (
      <RequireAuth roles={['HR']}>
        {withLayout(<JobDetailPage isCreate />)}
      </RequireAuth>
    ),
  },
  {
    path: '/job/my-publish',
    element: (
      <RequireAuth roles={['HR']}>
        {withLayout(<MyPublishPage />)}
      </RequireAuth>
    ),
  },
  {
    path: '/job/my-apply',
    element: (
      <RequireAuth roles={['SEEKER']}>
        {withLayout(<MyApplyPage />)}
      </RequireAuth>
    ),
  },
  {
    path: '/resume/my',
    element: (
      <RequireAuth roles={['SEEKER']}>
        {withLayout(<ResumePage isMy />)}
      </RequireAuth>
    ),
  },
  {
    path: '/resume/:resume_id',
    element: (
      <RequireAuth>
        {withLayout(<ResumePage />)}
      </RequireAuth>
    ),
  },
  {
    path: '/resume/list',
    element: (
      <RequireAuth roles={['HR']}>
        {withLayout(<ResumeListPage />)}
      </RequireAuth>
    ),
  },
  {
    path: '/interview/:job_id',
    element: (
      <RequireAuth roles={['SEEKER']}>
        {withLayout(<InterviewPage />)}
      </RequireAuth>
    ),
  },
  {
    path: '/interview/report/:session_id',
    element: (
      <RequireAuth>
        {withLayout(<InterviewReportPage />)}
      </RequireAuth>
    ),
  },
  {
    path: '/403',
    element: withLayout(<ForbiddenPage />),
  },
  {
    path: '/500',
    element: withLayout(<ServerErrorPage />),
  },
  {
    path: '*',
    element: withLayout(<NotFoundPage />),
  },
])