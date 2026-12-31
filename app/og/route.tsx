import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px',
          background: 'linear-gradient(135deg, #0b2a55 0%, #020617 60%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            style={{
              width: '56px',
              height: '6px',
              background: '#22d3ee',
              borderRadius: '999px',
            }}
          />
          <div style={{ fontSize: '28px', letterSpacing: '6px', color: '#67e8f9' }}>
            NAPSTERTEC
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: '84px', fontWeight: 800, lineHeight: 1.05 }}>
            NapsterTec Group
          </div>
          <div style={{ marginTop: '24px', fontSize: '44px', color: '#67e8f9' }}>
            We engineer what comes next.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '28px',
            color: '#cbd5e1',
            borderTop: '2px solid rgba(103, 232, 249, 0.35)',
            paddingTop: '28px',
          }}
        >
          <div>www.napstertec.com</div>
          <div>Tamale, Ghana</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
