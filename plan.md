create a web page with local caching and offline support to store personal financial data to generate a CIBIL-like score for personal finances without restricting purely to the credit scoring system. A score for daily spendings.

features:
- local caching and offline support
- spending pattern recognition
- savings ratio, tendency and yield
- emergency find score
- debt risk indicators

generate a clean web page with the template:
'''
:root {
  /* Core Palette */
  --google-blue: #1a73e8;
  --google-grey-100: #f8f9fa;
  --google-grey-900: #202124;
  
  /* AI Gradient Spectrum */
  --gemini-gradient: linear-gradient(135deg, #4285f4, #9b72cb, #d96570, #f4af54);
  --soft-glow: rgba(66, 133, 244, 0.05);

  /* Typography & Spacing */
  --font-main: 'Google Sans', 'Roboto', sans-serif;
  --radius-lg: 28px;
  --radius-md: 16px;
  --section-padding: 80px 24px;
}

body {
  margin: 0;
  font-family: var(--font-main);
  background-color: #ffffff;
  color: var(--google-grey-900);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

/* --- Hero Section --- */
.ai-hero {
  padding: var(--section-padding);
  text-align: center;
  background: radial-gradient(circle at 50% -20%, #e8f0fe 0%, #ffffff 50%);
  overflow: hidden;
}

.ai-hero h1 {
  font-size: clamp(2.5rem, 5vw, 4rem);
  font-weight: 500;
  letter-spacing: -0.02em;
  margin-bottom: 24px;
}

/* --- The Animated "Gemini" Background --- */
.gemini-surface {
  position: relative;
  background: var(--google-grey-100);
  border-radius: var(--radius-lg);
  padding: 40px;
  overflow: hidden;
  border: 1px solid rgba(0,0,0,0.05);
}

.gemini-surface::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: var(--gemini-gradient);
  filter: blur(80px);
  opacity: 0.15;
  animation: drift 15s infinite alternate ease-in-out;
  z-index: 0;
}

@keyframes drift {
  from { transform: rotate(0deg) scale(1); }
  to { transform: rotate(10deg) scale(1.1); }
}

/* --- Components --- */
.ai-card {
  position: relative;
  z-index: 1;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border-radius: var(--radius-md);
  padding: 32px;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.ai-card:hover {
  transform: translateY(-4px);
  background: #ffffff;
}

.btn-pill {
  display: inline-flex;
  padding: 12px 28px;
  background: var(--google-blue);
  color: white;
  border-radius: 100px;
  text-decoration: none;
  font-weight: 500;
  transition: box-shadow 0.2s;
}

.btn-pill:hover {
  box-shadow: 0 4px 12px rgba(26, 115, 232, 0.3);
}

/* --- Utility Classes --- */
.text-gradient {
  background: var(--gemini-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: inline-block;
}
'''

ensure basic OOPS principles are followed
ensure ACID properties are followed
ensure the data is secure and locally cached
ensure the directory is designed for iterative development
