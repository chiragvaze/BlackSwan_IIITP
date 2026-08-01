"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function BlackSwanAnimatedLogo() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Calculate normalized mouse position (-1 to 1)
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePos({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="relative flex items-center justify-center w-full h-[400px] rounded-2xl overflow-hidden"
      style={{
        background: "radial-gradient(circle at center, rgba(30, 27, 75, 0.4) 0%, rgba(13, 13, 32, 0.8) 100%)",
        border: "1px solid rgba(212, 175, 55, 0.15)", // Subtle gold border
      }}>
      
      {/* Animated background stars/nodes */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 4 + 1 + "px",
            height: Math.random() * 4 + 1 + "px",
            background: Math.random() > 0.5 ? "#d4af37" : "#8b5cf6", // Gold and purple
            left: Math.random() * 100 + "%",
            top: Math.random() * 100 + "%",
            boxShadow: "0 0 10px rgba(212, 175, 55, 0.5)",
          }}
          animate={{
            y: [0, Math.random() * -30 - 10, 0],
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: Math.random() * 3 + 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: Math.random() * 2,
          }}
        />
      ))}

      {/* Floating lines connecting nodes (SVG) */}
      <svg className="absolute inset-0 w-full h-full opacity-30">
        <motion.path
          d="M 20 80 Q 150 10 300 150 T 500 100"
          stroke="url(#goldGradient)"
          strokeWidth="1.5"
          fill="none"
          animate={{
            pathLength: [0, 1, 0],
            opacity: [0, 1, 0]
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M 400 300 Q 250 380 150 250 T -50 200"
          stroke="url(#goldGradient)"
          strokeWidth="1.5"
          fill="none"
          animate={{
            pathLength: [0, 1, 0],
            opacity: [0, 1, 0]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear", delay: 2 }}
        />
        <defs>
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#d4af37" stopOpacity="1" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>

      {/* Center Logo Container with Parallax and Glow */}
      <motion.div
        className="relative z-10 rounded-full flex items-center justify-center p-2"
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          boxShadow: "0 0 50px rgba(212, 175, 55, 0.2), inset 0 0 20px rgba(212, 175, 55, 0.1)",
          backdropFilter: "blur(10px)",
        }}
        animate={{
          x: mousePos.x * -15, // Parallax opposite to mouse
          y: mousePos.y * -15,
        }}
        transition={{ type: "spring", stiffness: 75, damping: 15 }}
      >
        {/* Pulsing Aura */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(212, 175, 55, 0.3) 0%, transparent 70%)" }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* The User's Image */}
        <motion.img
          src="/swan-logo.png"
          alt="Black Swan Logo"
          className="relative z-20 w-48 h-48 md:w-56 md:h-56 object-cover rounded-full"
          style={{ 
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
            border: "2px solid rgba(212, 175, 55, 0.3)" // subtle gold border to frame it nicely
          }}
          animate={{
            y: [0, -8, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </motion.div>
    </div>
  );
}
