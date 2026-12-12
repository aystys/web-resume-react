import JobPublishMain from '../components/JobPublishMain'
import { usePublishJobSearchStore } from '@/store/jobSearchStore'

const MyPublishPage = () => {
  return (
    <div style={{ backgroundColor: 'rgb(248, 249, 250)', minHeight: '100%' }}>
      <JobPublishMain store={usePublishJobSearchStore} />
    </div>
  )
}

export default MyPublishPage