import { useState, useEffect, useRef, useCallback } from 'react'
import { Button, Tree, Checkbox } from 'antd'
import type { TreeProps } from 'antd'
import { getJobFilter } from '@/shared/services/jobFilter'
import type { JobPart } from '@/shared/types'
import './SearchFilter.css'

interface TreeNode {
  title: string
  key: string | number
  children?: TreeNode[]
}

interface CityCheckboxItem {
  label: string
  value: string | number
  checked: boolean
}

const SearchFilter = ({
  onJobPartChange,
  onCityChange,
  onClear,
}: {
  onJobPartChange: (parts: JobPart[]) => void
  onCityChange: (cities: string[]) => void
  onClear: () => void
}) => {
  const [treeData, setTreeData] = useState<TreeNode[]>([])
  const [expandedKeys, setExpandedKeys] = useState<(string | number)[]>([])
  const [checkedKeys, setCheckedKeys] = useState<(string | number)[]>([])
  const [cityOptions, setCityOptions] = useState<CityCheckboxItem[]>([])

  const treeDataRef = useRef(treeData)
  useEffect(() => { treeDataRef.current = treeData }, [treeData])

  useEffect(() => {
    const loadBaseFilter = async () => {
      try {
        const res = await getJobFilter()
        const tree: TreeNode[] = (res.JobPart as JobPart[]).map((part, index: number) => {
          const parentValue = index + 1
          return {
            title: part.JobPart1,
            key: parentValue,
            children: part.JobPart2.map((childName: string, childIndex: number) => ({
              title: childName,
              key: Number(`${parentValue}${childIndex + 1}`),
            })),
          }
        })
        setTreeData(tree)
        if (tree.length > 0) {
          setExpandedKeys([tree[0].key])
        }
        setCityOptions(
          res.JobCity.map((cityName: string, index: number) => ({
            label: cityName,
            value: index + 1,
            checked: false,
          }))
        )
      } catch (error) {
        console.error('Failed to load filter data:', error)
      }
    }
    loadBaseFilter()
  }, [])

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const debouncedSearch = useCallback(
    (fn: () => void, delay: number = 800) => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current)
      }
      debounceTimer.current = setTimeout(fn, delay)
    },
    []
  )

  const handleTreeCheck: TreeProps['onCheck'] = (checked) => {
    const keys = checked as (string | number)[]
    setCheckedKeys(keys)

    debouncedSearch(() => {
      const currentTree = treeDataRef.current
      const allNodes = currentTree.flatMap((category) => {
        return (
          category.children?.map((child) => ({
            categoryLabel: category.title,
            childLabel: child.title,
            childKey: child.key,
          })) || []
        )
      })
      const selected: JobPart[] = allNodes
        .filter((node) => keys.includes(node.childKey))
        .reduce<JobPart[]>((acc, node) => {
          const existing = acc.find((item) => item.JobPart1 === node.categoryLabel)
          if (existing) {
            existing.JobPart2.push(node.childLabel)
          } else {
            acc.push({ JobPart1: node.categoryLabel, JobPart2: [node.childLabel] })
          }
          return acc
        }, [])
      onJobPartChange(selected)
    })
  }

  const handleCityCheck = (value: string | number, checked: boolean) => {
    const newCityOptions = cityOptions.map((city) =>
      city.value === value ? { ...city, checked } : city
    )
    setCityOptions(newCityOptions)

    debouncedSearch(() => {
      const selected = newCityOptions.filter((c) => c.checked).map((c) => c.label)
      onCityChange(selected)
    })
  }

  const handleClearAll = () => {
    setCheckedKeys([])
    setCityOptions((prev) => prev.map((city) => ({ ...city, checked: false })))
    onClear()
  }

  return (
    <div className="filter-wrapper">
      <div className="filter-bar">
        <Button type="text" onClick={handleClearAll}>
          清除
        </Button>
      </div>

      <h2>职位类别</h2>
      <Tree
        treeData={treeData}
        checkable
        onCheck={handleTreeCheck}
        checkedKeys={checkedKeys}
        expandedKeys={expandedKeys}
        onExpand={(keys) => setExpandedKeys(keys as (string | number)[])}
      />

      <h2 className="city-title">工作地点</h2>
      <div className="city-list">
        {cityOptions.map((city) => (
          <div key={city.value} className="city-item">
            <Checkbox
              checked={city.checked}
              onChange={(e) => handleCityCheck(city.value, e.target.checked)}
            >
              {city.label}
            </Checkbox>
          </div>
        ))}
      </div>
    </div>
  )
}

export default SearchFilter