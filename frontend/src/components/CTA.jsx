import React, { Suspense, useState } from "react";
import { useNavigate } from "react-router-dom"; // Add this import
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import { Model } from "./Model";

// Fallback component
function FallbackCar() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[2, 1, 1]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[1.5, 0.4, 0.8]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
    </group>
  );
}

const CTA = () => {
  const [canvasLoaded, setCanvasLoaded] = useState(false);
  const navigate = useNavigate(); // Add this hook

  return (
    <section
      style={{
        width: "100%",
        minHeight: "500px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 40px",
        background: "linear-gradient(135deg, #000000 0%, #1a1a1a 100%)",
        position: "relative",
        overflow: "hidden",
        borderBottom: "1px solid #333",
        marginTop: "-30px",
      }}
    >
      {/* Background texture */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.03) 0%, transparent 50%),
          linear-gradient(45deg, rgba(255,255,255,0.02) 25%, transparent 25%),
          linear-gradient(-45deg, rgba(255,255,255,0.02) 25%, transparent 25%)
        `,
        backgroundSize: "cover, 4px 4px, 4px 4px",
        pointerEvents: "none",
      }} />
      
      <div style={{
        maxWidth: "1200px",
        width: "100%",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "80px",
        alignItems: "center",
      }}>
        {/* LEFT CONTENT SECTION */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "28px",
        }}>
          {/* Premium Badge */}
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "8px 16px",
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "8px",
            width: "fit-content",
          }}>
            <div style={{
              width: "6px",
              height: "6px",
              backgroundColor: "#ffffff",
              borderRadius: "50%",
            }} />
            <span style={{
              fontSize: "12px",
              fontWeight: "600",
              color: "#ffffff",
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}>
              Premium Collection
            </span>
          </div>

          {/* Main Heading */}
          <h1 style={{
            fontSize: "56px",
            fontWeight: "300",
            lineHeight: "1.1",
            color: "#ffffff",
            margin: "0",
            fontFamily: "'Helvetica Neue', Arial, sans-serif",
          }}>
            Experience<br />
            <span style={{
              fontWeight: "700",
              background: "linear-gradient(135deg, #ffffff 0%, #cccccc 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
              Excellence
            </span>
          </h1>

          {/* Description */}
          <p style={{
            fontSize: "18px",
            lineHeight: "1.7",
            color: "#b3b3b3",
            margin: "0",
            maxWidth: "480px",
            fontWeight: "300",
            letterSpacing: "0.2px",
          }}>
            Discover our exclusive premium fleet where exceptional vehicles meet unparalleled service. 
            This is just a glimpse of the extraordinary driving experiences that await you.
          </p>

          {/* Features List */}
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            margin: "12px 0",
          }}>
            {[
              "Premium vehicle selection",
              "Luxury driving experience",
              "Exceptional service standards",
              "Easy booking process"
            ].map((feature, index) => (
              <div key={index} style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                color: "#999999",
                fontSize: "15px",
                fontWeight: "300",
              }}>
                <div style={{
                  width: "18px",
                  height: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid #666",
                  borderRadius: "50%",
                }}>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path 
                      d="M8 2.5L4 6.5L2 4.5" 
                      stroke="#ffffff" 
                      strokeWidth="1.5" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {feature}
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            marginTop: "16px",
          }}>
            <button
              onClick={() => navigate("/cars")} // Add onClick handler
              style={{
                backgroundColor: "transparent",
                color: "#ffffff",
                padding: "16px 36px",
                borderRadius: "8px",
                border: "2px solid #ffffff",
                fontSize: "15px",
                fontWeight: "500",
                cursor: "pointer",
                transition: "all 0.3s ease",
                letterSpacing: "0.5px",
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = "#ffffff";
                e.target.style.color = "#000000";
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = "transparent";
                e.target.style.color = "#ffffff";
              }}
            >
              Explore All Vehicles
            </button>
          </div>
        </div>

        {/* RIGHT 3D MODEL SECTION */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}>
          <div
            style={{
              width: "100%",
              maxWidth: "500px",
              height: "420px",
              borderRadius: "12px",
              overflow: "hidden",
              backgroundColor: "#0a0a0a",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              boxShadow: `
                0 25px 50px -12px rgba(0, 0, 0, 0.5),
                inset 0 1px 0 rgba(255, 255, 255, 0.05)
              `,
              position: "relative",
            }}
          >
            {!canvasLoaded && (
              <div style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: "#666666",
                fontSize: "14px",
                zIndex: 1,
                backgroundColor: "#0a0a0a",
                gap: "16px",
                fontWeight: "300",
                letterSpacing: "0.5px",
              }}>
                <div style={{
                  width: "32px",
                  height: "32px",
                  border: "2px solid #333",
                  borderTop: "2px solid #ffffff",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                }} />
                Loading Premium Vehicle...
              </div>
            )}
            
            <Canvas
              onCreated={() => setCanvasLoaded(true)}
              style={{
                opacity: canvasLoaded ? 1 : 0,
                transition: 'opacity 0.5s ease-in-out'
              }}
            >
              <ambientLight intensity={0.6} />
              <directionalLight 
                position={[5, 5, 5]} 
                intensity={1.5} 
                castShadow
                color="#ffffff"
              />
              <pointLight position={[-5, 3, -5]} intensity={0.3} color="#ffffff" />
              
              <Suspense fallback={<FallbackCar />}>
                <Model 
                  scale={1.2} 
                  position={[0, -0.5, 0]}
                  rotation={[0, -0.3, 0]}
                />
                <Environment preset="night" />
              </Suspense>
              
              <OrbitControls 
                enableZoom={false} 
                autoRotate 
                autoRotateSpeed={2.5}
                enablePan={false}
                minPolarAngle={Math.PI / 6}
                maxPolarAngle={Math.PI / 2}
              />
            </Canvas>
          </div>
        </div>
      </div>

      {/* Add CSS animations */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </section>
  );
};

export default CTA;