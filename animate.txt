// components/AvatarAnimation.jsx
"use client";

import { useEffect, useState, useRef, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Html, useProgress, Loader } from '@react-three/drei';
import * as THREE from 'three';

// 3D Avatar Component
function ThreeDAvatar({ animation, expression, theme }) {
  const groupRef = useRef();
  const headRef = useRef();
  const mouthRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  
  const { camera } = useThree();
  
  // Initial camera setup
  useEffect(() => {
    camera.position.set(0, 1, 5);
    camera.lookAt(0, 1, 0);
  }, [camera]);
  
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    if (!groupRef.current) return;
    
    // Base idle animation
    groupRef.current.position.y = Math.sin(time * 0.5) * 0.05;
    
    // Animation states
    switch(animation) {
      case 'speaking':
        // Mouth animation for speaking
        if (mouthRef.current) {
          mouthRef.current.scale.y = 0.3 + Math.sin(time * 10) * 0.2;
        }
        // Slight head bob
        groupRef.current.rotation.y = Math.sin(time * 3) * 0.05;
        break;
        
      case 'thinking':
        // Thinking animation - head tilt and slow rotation
        groupRef.current.rotation.x = Math.sin(time * 0.5) * 0.05;
        groupRef.current.rotation.y = time * 0.1;
        break;
        
      case 'explain':
        // Explaining animation - more movement
        groupRef.current.rotation.x = Math.sin(time * 2) * 0.1;
        groupRef.current.rotation.y = Math.sin(time * 1.5) * 0.05;
        break;
        
      case 'happy':
        // Happy animation - bouncy
        groupRef.current.position.y = 0.5 + Math.sin(time * 2) * 0.1;
        groupRef.current.rotation.y = Math.sin(time) * 0.1;
        break;
        
      default:
        // Idle - gentle breathing
        groupRef.current.position.y = Math.sin(time * 0.5) * 0.05;
    }
    
    // Eye blinking
    if (leftEyeRef.current && rightEyeRef.current) {
      const blink = Math.sin(time * 0.5) > 0.95 ? 0.1 : 1;
      leftEyeRef.current.scale.y = blink;
      rightEyeRef.current.scale.y = blink;
    }
    
    // Expression changes
    if (mouthRef.current) {
      switch(expression) {
        case 'happy':
          mouthRef.current.position.y = -0.2;
          mouthRef.current.scale.x = 0.4;
          mouthRef.current.scale.y = 0.1;
          break;
        case 'thinking':
          mouthRef.current.position.y = -0.3;
          mouthRef.current.scale.x = 0.3;
          mouthRef.current.scale.y = 0.05;
          break;
        case 'explaining':
          mouthRef.current.position.y = -0.25;
          mouthRef.current.scale.x = 0.5;
          mouthRef.current.scale.y = 0.2;
          break;
        default:
          mouthRef.current.position.y = -0.3;
          mouthRef.current.scale.x = 0.4;
          mouthRef.current.scale.y = 0.1;
      }
    }
  });

  // Colors based on theme
  const colors = {
    primary: theme === 'dark' ? '#4f46e5' : '#3b82f6',
    secondary: theme === 'dark' ? '#7c3aed' : '#8b5cf6',
    accent: theme === 'dark' ? '#f59e0b' : '#f59e0b',
    skin: theme === 'dark' ? '#374151' : '#f3f4f6',
  };

  return (
    <group ref={groupRef}>
      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.7, 1.8, 8]} />
        <meshStandardMaterial color={colors.primary} />
      </mesh>
      
      {/* Head */}
      <group ref={headRef} position={[0, 1.2, 0]}>
        <mesh>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshStandardMaterial color={colors.skin} />
        </mesh>
        
        {/* Eyes */}
        <mesh ref={leftEyeRef} position={[-0.25, 0.1, 0.7]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="white" />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.25, 0.1, 0.7]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="white" />
        </mesh>
        
        {/* Eye pupils */}
        <mesh position={[-0.25, 0.1, 0.85]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color="black" />
        </mesh>
        <mesh position={[0.25, 0.1, 0.85]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color="black" />
        </mesh>
        
        {/* Mouth */}
        <mesh ref={mouthRef} position={[0, -0.3, 0.7]}>
          <boxGeometry args={[0.4, 0.1, 0.1]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>
      
      {/* Shoulders */}
      <mesh position={[-0.6, 0.5, 0]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.3, 0.4, 0.6]} />
        <meshStandardMaterial color={colors.secondary} />
      </mesh>
      <mesh position={[0.6, 0.5, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.3, 0.4, 0.6]} />
        <meshStandardMaterial color={colors.secondary} />
      </mesh>
      
      {/* Neck */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.2, 0.3, 0.3, 8]} />
        <meshStandardMaterial color={colors.skin} />
      </mesh>
    </group>
  );
}

// Loading component
function Loader3D() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs mt-2 text-gray-600">Loading 3D Avatar: {Math.round(progress)}%</p>
      </div>
    </Html>
  );
}

// Main Avatar Component
export default function AvatarAnimation({ messages, theme }) {
  const [currentAnimation, setCurrentAnimation] = useState('idle');
  const [expression, setExpression] = useState('neutral');
  const [is3DSupported, setIs3DSupported] = useState(true);
  const [webGLError, setWebGLError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const canvasRef = useRef(null);

  // Detect animation triggers from messages
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.sender === 'ai') {
        // Extract animation from message or determine based on content
        let anim = 'idle';
        const text = lastMessage.text.toLowerCase();
        
        if (text.includes('think') || text.includes('consider') || text.includes('let me')) {
          anim = 'thinking';
        } else if (text.includes('explain') || text.includes('understand') || text.includes('means')) {
          anim = 'explain';
        } else if (text.includes('great') || text.includes('good job') || text.includes('excellent')) {
          anim = 'happy';
        } else if (lastMessage.isLoading) {
          anim = 'thinking';
        } else {
          anim = 'speaking';
        }
        
        setCurrentAnimation(anim);
        
        // Set expression
        if (anim === 'thinking') setExpression('thinking');
        else if (anim === 'happy') setExpression('happy');
        else if (anim === 'explain') setExpression('explaining');
        else setExpression('neutral');
      }
    }
  }, [messages]);

  // Check WebGL support
  useEffect(() => {
    const checkWebGL = () => {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        
        if (!gl) {
          throw new Error('WebGL not supported');
        }
        
        // Test WebGL capabilities
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : 'Unknown';
        
        console.log('WebGL Renderer:', renderer);
        
        // Check for potential issues
        const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        if (maxTextureSize < 2048) {
          console.warn('Limited WebGL texture size:', maxTextureSize);
        }
        
        setIs3DSupported(true);
        setWebGLError(null);
        
      } catch (error) {
        console.error('WebGL check failed:', error);
        setIs3DSupported(false);
        setWebGLError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    checkWebGL();

    // Handle WebGL context loss
    const handleContextLoss = (event) => {
      event.preventDefault();
      console.warn('WebGL context lost');
      setIs3DSupported(false);
      setWebGLError('WebGL context lost');
    };

    const handleContextRestored = () => {
      console.log('WebGL context restored');
      setIs3DSupported(true);
      setWebGLError(null);
    };

    if (canvasRef.current) {
      canvasRef.current.addEventListener('webglcontextlost', handleContextLoss);
      canvasRef.current.addEventListener('webglcontextrestored', handleContextRestored);
    }

    return () => {
      if (canvasRef.current) {
        canvasRef.current.removeEventListener('webglcontextlost', handleContextLoss);
        canvasRef.current.removeEventListener('webglcontextrestored', handleContextRestored);
      }
    };
  }, []);

  // Fallback to 2D if WebGL not supported
  if (!is3DSupported || isLoading) {
    return <Simple2DAvatar animation={currentAnimation} expression={expression} theme={theme} error={webGLError} />;
  }

  return (
    <div className="w-full h-full relative">
      <Canvas
        ref={canvasRef}
        camera={{ position: [0, 1, 5], fov: 50 }}
        style={{ 
          background: theme === 'dark' ? '#1f2937' : '#f3f4f6',
          width: '100%',
          height: '100%'
        }}
        onCreated={({ gl }) => {
          // Configure WebGL renderer
          gl.setClearColor(theme === 'dark' ? '#1f2937' : '#f3f4f6');
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          
          // Handle context loss
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setIs3DSupported(false);
          });
        }}
      >
        <Suspense fallback={<Loader3D />}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
          <pointLight position={[-5, 5, -5]} intensity={0.5} color="#3b82f6" />
          
          <ThreeDAvatar 
            animation={currentAnimation}
            expression={expression}
            theme={theme}
          />
          
          <OrbitControls 
            enableZoom={true}
            enablePan={false}
            maxPolarAngle={Math.PI / 1.5}
            minPolarAngle={Math.PI / 3}
            maxDistance={8}
            minDistance={3}
            enableDamping
            dampingFactor={0.05}
          />
        </Suspense>
      </Canvas>
      
      {/* Animation Indicator */}
      <div className="absolute bottom-2 left-2 px-2 py-1 rounded-full bg-black/50 text-white text-xs">
        {currentAnimation} • {expression}
      </div>
      
      {/* Controls Help */}
      <div className="absolute bottom-2 right-2 px-2 py-1 rounded-full bg-black/50 text-white text-xs">
        Drag to rotate • Scroll to zoom
      </div>
    </div>
  );
}

// 2D Fallback Avatar
function Simple2DAvatar({ animation, expression, theme, error }) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const frames = {
    idle: ['😐', '🙂'],
    speaking: ['😐', '🗣️', '😐'],
    thinking: ['🤔', '💭', '🤔'],
    explain: ['👨‍🏫', '👉', '📚'],
    happy: ['😊', '😄', '🎉']
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFrame(prev => (prev + 1) % (frames[animation]?.length || 1));
    }, 500);
    
    return () => clearInterval(interval);
  }, [animation, frames]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="text-center p-4">
        {error && (
          <div className={`mb-3 p-2 rounded-lg text-xs ${
            theme === 'dark' 
              ? 'bg-yellow-900/30 text-yellow-300 border border-yellow-700' 
              : 'bg-yellow-100 text-yellow-800 border border-yellow-300'
          }`}>
            <p className="font-medium">⚠️ 3D Avatar Unavailable</p>
            <p className="opacity-75">{error}</p>
            <p className="text-xs mt-1">Using 2D fallback</p>
          </div>
        )}
        
        <div className="relative inline-block">
          {/* Animated background effect */}
          <div className={`absolute inset-0 rounded-full -z-10 ${
            theme === 'dark' 
              ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10' 
              : 'bg-gradient-to-r from-blue-200/20 to-purple-200/20'
          } ${animation === 'speaking' ? 'animate-pulse' : ''}`} 
          style={{ 
            width: '120px', 
            height: '120px',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)'
          }}></div>
          
          {/* Avatar emoji */}
          <div className="text-7xl mb-3">
            {frames[animation]?.[currentFrame] || '🤖'}
          </div>
        </div>
        
        {/* Status indicator */}
        <div className={`text-sm px-3 py-1.5 rounded-full inline-flex items-center gap-2 ${
          theme === 'dark' 
            ? 'bg-gray-700 text-gray-300' 
            : 'bg-gray-100 text-gray-700'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            animation === 'speaking' ? 'bg-green-500 animate-pulse' :
            animation === 'thinking' ? 'bg-yellow-500 animate-pulse' :
            animation === 'happy' ? 'bg-pink-500' :
            'bg-blue-500'
          }`}></div>
          <span className="capitalize">{animation}</span>
          <span className="opacity-50">•</span>
          <span className="capitalize">{expression}</span>
        </div>
        
        {/* Speech bubble */}
        {animation === 'speaking' && (
          <div className={`absolute top-2 left-2 md:top-4 md:left-4 p-2 md:p-3 rounded-2xl max-w-[60%] animate-fadeIn ${
            theme === 'dark' 
              ? 'bg-gray-700 text-white' 
              : 'bg-white text-gray-800 shadow-lg'
          }`}>
            <div className="text-xs opacity-75">AI Tutor:</div>
            <div className="text-sm">Helping you learn...</div>
            <div className="absolute -bottom-1 left-4 w-3 h-3 transform rotate-45 bg-inherit"></div>
          </div>
        )}
      </div>
    </div>
  );
}