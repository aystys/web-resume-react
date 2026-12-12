import { useEffect } from 'react'
import { Input, Button } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import SearchFilter from './SearchFilter'
import JobPageList from './JobPageList'
import type { JobSearchStoreHook } from '@/store/jobSearchStore'
import useUserStore from '@/store/userStore'
import './JobSearchContent.css'

interface JobSearchContentProps {
  initSearchOption?: number
  store: JobSearchStoreHook
}

const JobSearchContent = ({ initSearchOption, store }: JobSearchContentProps) => {
  const {
    searchKeywords,
    setSearchKeywords,
    pageDataList,
    total,
    isLoading,
    pageNum,
    pageSize,
    searchOption,
    checkJobPartHook,
    checkCityHook,
    clearButtonHook,
    changePageHook,
    searchButtonHook,
    initPageSearch,
    resetState,
  } = store()

  const { token } = useUserStore()

  const showExtra = searchOption > 0 && !!token
  const showMatchTip = total > 0

  useEffect(() => {
    if (initSearchOption !== undefined) {
      initPageSearch(initSearchOption)
    }
    return () => {
      resetState()
    }
  }, [initSearchOption, initPageSearch, resetState])

  const handleSearch = () => {
    searchButtonHook()
  }

  return (
    <div className="main-content-wrapper">
      <div className="search-wrapper">
        <Input
          value={searchKeywords}
          onChange={(e) => setSearchKeywords(e.target.value)}
          placeholder="输入城市与职位进行搜索"
          size="large"
          className="search-input"
          onPressEnter={handleSearch}
        />
        <Button
          type="primary"
          shape="circle"
          icon={<SearchOutlined />}
          className="search-btn"
          onClick={handleSearch}
        />
      </div>

      <div className="content-panel">
        <div className="left-panel">
          <SearchFilter
            onJobPartChange={checkJobPartHook}
            onCityChange={checkCityHook}
            onClear={clearButtonHook}
          />
        </div>
        <div className="right-panel">
          {showMatchTip && (
            <div className="match-tip">匹配岗位 {total}</div>
          )}
          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
            </div>
          ) : (
            <JobPageList
              jobDataList={pageDataList}
              showExtra={showExtra}
              currentPage={pageNum}
              pageSize={pageSize}
              total={total}
              onPageChange={changePageHook}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default JobSearchContent