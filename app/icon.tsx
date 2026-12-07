import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#15191d',
          border: '2px solid #15191d',
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            background: '#d94f1e',
          }}
        />
      </div>
    ),
    { ...size }
  )
}
