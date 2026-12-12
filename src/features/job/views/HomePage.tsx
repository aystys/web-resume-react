import JobSearchContent from '../components/JobSearchContent'
import { useHomeJobSearchStore } from '@/store/jobSearchStore'

const HomePage = () => {
  return <JobSearchContent initSearchOption={0} store={useHomeJobSearchStore} />
}

export default HomePage