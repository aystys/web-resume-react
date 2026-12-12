import JobMain from '../components/JobMain'

interface JobDetailPageProps {
  isCreate?: boolean
}

const JobDetailPage = ({ isCreate }: JobDetailPageProps) => {
  return (
    <div style={{ backgroundColor: 'rgb(248, 249, 250)', minHeight: '100%' }}>
      <JobMain isCreate={isCreate} />
    </div>
  )
}

export default JobDetailPage