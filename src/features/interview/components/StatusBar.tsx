import { Tag } from 'antd'

interface StatusBarProps {
  connected: boolean
  micActive: boolean
  speaking: boolean
}

export default function StatusBar({
  connected,
  micActive,
  speaking,
}: StatusBarProps) {
  return (
    <div className="interview-status-bar">
      <Tag color={connected ? 'success' : 'error'}>{connected ? '已连接' : '连接断开'}</Tag>
      <Tag color={micActive ? 'success' : 'default'}>
        {micActive ? '麦克风已开启' : '麦克风未开启'}
      </Tag>
      {speaking && <Tag color="blue">面试官播放中</Tag>}
    </div>
  )
}