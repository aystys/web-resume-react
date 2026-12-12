import { ReactNode } from 'react'
import { message } from 'antd'

/**
 * 可增删的数组编辑区（教育/技能/经历/项目共用）：
 * 负责「至少保留 1 项 / 最多 N 项」的上限校验与增删按钮，
 * 具体字段渲染交给 renderItem。
 */
interface ArrayFieldProps<T> {
  items: T[]
  readonly: boolean
  max: number
  maxMessage: string
  minMessage: string
  createItem: () => T
  onChange: (items: T[]) => void
  renderItem: (item: T, index: number, updateItem: (next: T) => void) => ReactNode
}

const ArrayField = <T,>({
  items,
  readonly,
  max,
  maxMessage,
  minMessage,
  createItem,
  onChange,
  renderItem,
}: ArrayFieldProps<T>) => {
  const addItem = (index: number) => {
    if (items.length >= max) {
      message.warning(maxMessage)
      return
    }
    const next = [...items]
    next.splice(index + 1, 0, createItem())
    onChange(next)
  }

  const removeItem = (index: number) => {
    if (items.length <= 1) {
      message.warning(minMessage)
      return
    }
    onChange(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, next: T) => {
    const arr = [...items]
    arr[index] = next
    onChange(arr)
  }

  return (
    <>
      {items.map((item, index) => (
        <div key={index} className="item-row">
          {renderItem(item, index, (next) => updateItem(index, next))}
          {!readonly && (
            <div className="row-actions">
              {items.length !== 1 && (
                <button className="action-btn remove" onClick={() => removeItem(index)}>−</button>
              )}
              {index === items.length - 1 && items.length < max && (
                <button className="action-btn add" onClick={() => addItem(index)}>+</button>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  )
}

export default ArrayField
