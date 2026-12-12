import { useRef, useCallback, useState, useEffect } from 'react'

interface SlideVerifyProps {
  width: number
  height: number
  onSuccess: () => void
  onFail: () => void
}

const SlideVerify = ({ width, height, onSuccess, onFail }: SlideVerifyProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [sliding, setSliding] = useState(false)
  const [sliderX, setSliderX] = useState(0)
  const [verified, setVerified] = useState(false)
  const [targetX, setTargetX] = useState(0)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  useEffect(() => {
    setTargetX(Math.floor(Math.random() * (width - 80)) + 20)
  }, [width])

  const handleMouseDown = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (verified) return
    setSliding(true)
    const pos = 'touches' in e ? e.touches[0] : e
    setDragStart({ x: pos.clientX, y: pos.clientY })
  }, [verified])

  const handleMouseMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!sliding || verified) return
    const pos = 'touches' in e ? e.touches[0] : e
    const dx = pos.clientX - dragStart.x
    const newX = Math.max(0, Math.min(width - 60, dx))
    setSliderX(newX)
  }, [sliding, verified, dragStart, width])

  const handleMouseUp = useCallback(() => {
    if (!sliding || verified) return
    setSliding(false)
    const tolerance = 15
    if (Math.abs(sliderX - targetX) <= tolerance) {
      setVerified(true)
      onSuccess()
    } else {
      onFail()
      setSliderX(0)
    }
  }, [sliding, verified, sliderX, targetX, onSuccess, onFail])

  useEffect(() => {
    if (!sliding) return
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('touchmove', handleMouseMove)
    window.addEventListener('touchend', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('touchmove', handleMouseMove)
      window.removeEventListener('touchend', handleMouseUp)
    }
  }, [sliding, handleMouseMove, handleMouseUp])

  return (
    <div
      ref={containerRef}
      style={{
        width,
        height,
        position: 'relative',
        background: '#f0f0f0',
        borderRadius: 4,
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Target area */}
      <div
        style={{
          position: 'absolute',
          left: targetX,
          top: 10,
          width: 40,
          height: height - 20,
          background: 'rgba(64, 158, 255, 0.3)',
          borderRadius: 2,
          transition: verified ? 'opacity 0.3s' : 'none',
          opacity: verified ? 0 : 1,
        }}
      />
      {/* Slider track */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 40,
          background: '#e4e7ed',
          borderRadius: '0 0 4px 4px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: sliderX + 30,
            background: verified ? '#67c23a' : '#409eff',
            borderRadius: '0 0 0 4px',
            transition: sliding ? 'none' : 'width 0.3s',
          }}
        />
        <div
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
          style={{
            position: 'absolute',
            left: sliderX,
            top: -5,
            width: 60,
            height: 50,
            background: verified ? '#67c23a' : '#fff',
            border: `1px solid ${verified ? '#67c23a' : '#409eff'}`,
            borderRadius: 4,
            cursor: verified ? 'default' : 'grab',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            transition: sliding ? 'none' : 'left 0.3s',
            zIndex: 2,
          }}
        >
          {verified ? '✓' : '→'}
        </div>
      </div>
      <span
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: verified ? '#67c23a' : '#909399',
          fontSize: 14,
          zIndex: 1,
        }}
      >
        {verified ? '验证通过' : '拖动滑块验证'}
      </span>
    </div>
  )
}

export default SlideVerify