import { Carousel } from 'antd'

const images = [
  '/src/assets/head-carousel/head1.png',
  '/src/assets/head-carousel/head2.png',
  '/src/assets/head-carousel/head3.png',
  '/src/assets/head-carousel/head4.png',
]

const HeaderCarousel = () => {
  return (
    <Carousel autoplay autoplaySpeed={5000}>
      {images.map((img, index) => (
        <div key={index}>
          <div
            style={{
              height: '200px',
              backgroundColor: '#e4e7ed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#999',
              fontSize: 24,
              overflow: 'hidden',
            }}
          >
            {img.startsWith('/') ? (
              <img
                src={img}
                alt={`Banner ${index + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  const target = e.currentTarget
                  target.style.display = 'none'
                }}
              />
            ) : (
              `Banner ${index + 1}`
            )}
          </div>
        </div>
      ))}
    </Carousel>
  )
}

export default HeaderCarousel