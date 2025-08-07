"use client";
import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import { FaLock, FaEye, FaEyeSlash, FaUser } from "react-icons/fa";
import { UserContext } from "../context/UserContext";
import toast from "react-hot-toast";
import Axioscall from "../Service/Axioscall";

export default function Login() {
  const router = useRouter();
  const [UserName, setUserName] = useState("");
  const [Password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { setUser } = useContext(UserContext);
  const [monkeyState, setMonkeyState] = useState("idle"); // idle, waving, dancing, thinking

  const backgroundImages = [
    "/images/Wonderlahome2.webp",
    "/images/WonderlaHightQulity4.jpg",
    "/images/Wonderlahome3.avif",
  ];
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBgIndex(
        (prevIndex) => (prevIndex + 1) % backgroundImages.length
      );
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    
    if (token && storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (user?.Username?.toLowerCase() === "superadmin") {
          router.replace("/superadminModule");
        } else {
          router.replace("/superadminModule");
        }
      } catch (error) {
        // If user data is corrupted, clear and stay on login
        localStorage.clear();
      }
    }
    // If no token or user, stay on login page
  }, [router]);

  // Random monkey animations
  useEffect(() => {
    const randomAnimations = ["waving", "dancing", "thinking"];
    const animationInterval = setInterval(() => {
      if (!isLoading && !error) {
        const randomAnim =
          randomAnimations[Math.floor(Math.random() * randomAnimations.length)];
        setMonkeyState(randomAnim);
        setTimeout(() => setMonkeyState("idle"), 2000);
      }
    }, 8000);

    return () => clearInterval(animationInterval);
  }, [isLoading, error]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    setMonkeyState("thinking");

    try {
      const response = await Axioscall("POST", `login`, { UserName, Password });

      if (response.data.message === "Login successful") {
        const { user, token } = response.data;
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("token", token);
        document.cookie = `token=${token}; path=/; SameSite=Lax`;
        setUser(user);

        setMonkeyState("dancing");
        toast.success("Login successful!", {
          duration: 1500,
          position: "top-center",
        });

        setTimeout(() => {
          if (user?.Username?.toLowerCase() === "superadmin") {
            router.push("/superadminModule");
          } else {
            router.push("/superadminModule");
          }
        }, 1000);
      } else {
        throw new Error("Login failed");
      }
    } catch (err) {
      let errorMsg = "Invalid credentials";
      if (err.response && err.response.data) {
        const backendMsg =
          err.response.data.message || err.response.data.error || "";
        if (backendMsg.toLowerCase().includes("username")) {
          errorMsg = "Invalid username";
        } else if (backendMsg.toLowerCase().includes("password")) {
          errorMsg = "Invalid password";
        }
      }
      setError(errorMsg);
      setMonkeyState("idle");
      toast.error(errorMsg, { duration: 2000, position: "top-center" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <style jsx>{`
        /* 3D Monkey Container */
        .monkey-3d-container {
          perspective: 1000px;
          transform-style: preserve-3d;
        }

        .monkey-main {
          transform-style: preserve-3d;
          transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Idle Animation - Breathing effect */
        @keyframes monkeyIdle {
          0%,
          100% {
            transform: translateY(0px) rotateX(0deg) rotateY(0deg) scale(1);
          }
          50% {
            transform: translateY(-5px) rotateX(2deg) rotateY(1deg) scale(1.02);
          }
        }

        /* Hand Waving Animation */
        @keyframes monkeyWaving {
          0%,
          100% {
            transform: translateY(0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)
              scale(1);
          }
          15% {
            transform: translateY(-10px) rotateX(-5deg) rotateY(5deg)
              rotateZ(5deg) scale(1.05);
          }
          30% {
            transform: translateY(-15px) rotateX(-8deg) rotateY(-5deg)
              rotateZ(-8deg) scale(1.08);
          }
          45% {
            transform: translateY(-20px) rotateX(-10deg) rotateY(8deg)
              rotateZ(10deg) scale(1.1);
          }
          60% {
            transform: translateY(-15px) rotateX(-8deg) rotateY(-8deg)
              rotateZ(-5deg) scale(1.08);
          }
          75% {
            transform: translateY(-10px) rotateX(-5deg) rotateY(5deg)
              rotateZ(8deg) scale(1.05);
          }
        }

        /* Dancing Animation */
        @keyframes monkeyDancing {
          0% {
            transform: translateY(0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)
              scale(1);
          }
          12.5% {
            transform: translateY(-20px) rotateX(-10deg) rotateY(15deg)
              rotateZ(10deg) scale(1.1);
          }
          25% {
            transform: translateY(-30px) rotateX(-15deg) rotateY(-15deg)
              rotateZ(-15deg) scale(1.15);
          }
          37.5% {
            transform: translateY(-25px) rotateX(-12deg) rotateY(20deg)
              rotateZ(12deg) scale(1.12);
          }
          50% {
            transform: translateY(-35px) rotateX(-18deg) rotateY(0deg)
              rotateZ(0deg) scale(1.18);
          }
          62.5% {
            transform: translateY(-25px) rotateX(-12deg) rotateY(-20deg)
              rotateZ(-12deg) scale(1.12);
          }
          75% {
            transform: translateY(-30px) rotateX(-15deg) rotateY(15deg)
              rotateZ(15deg) scale(1.15);
          }
          87.5% {
            transform: translateY(-20px) rotateX(-10deg) rotateY(-15deg)
              rotateZ(-10deg) scale(1.1);
          }
          100% {
            transform: translateY(0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)
              scale(1);
          }
        }

        /* Thinking Animation */
        @keyframes monkeyThinking {
          0%,
          100% {
            transform: translateY(0px) rotateX(0deg) rotateY(0deg) scale(1);
          }
          25% {
            transform: translateY(-8px) rotateX(-5deg) rotateY(-10deg)
              scale(1.03);
          }
          50% {
            transform: translateY(-12px) rotateX(-8deg) rotateY(0deg)
              scale(1.05);
          }
          75% {
            transform: translateY(-8px) rotateX(-5deg) rotateY(10deg)
              scale(1.03);
          }
        }

        /* Apply animations based on state */
        .monkey-idle {
          animation: monkeyIdle 3s ease-in-out infinite;
        }

        .monkey-waving {
          animation: monkeyWaving 2s ease-in-out infinite;
        }

        .monkey-dancing {
          animation: monkeyDancing 1.5s ease-in-out infinite;
        }

        .monkey-thinking {
          animation: monkeyThinking 2s ease-in-out infinite;
        }

        /* 3D Lighting Effect */
        .monkey-main::before {
          // content: "Helloo";
          position: absolute;
          top: -20px;
          left: -20px;
          right: -20px;
          bottom: -20px;
          background: radial-gradient(
            // ellipse at 30% 30%,
            rgba(255, 255, 255, 0.3) 0%,
            rgba(255, 255, 255, 0.1) 40%,
            transparent 70%
          );
          border-radius: 50%;
          pointer-events: none;
          z-index: -1;
        }

        /* Enhanced Shadow */
        .monkey-shadow {
          position: absolute;
          bottom: -40px;
          left: 50%;
          transform: translateX(-50%);
          width: 120px;
          height: 20px;
          background: radial-gradient(
            ellipse,
            rgba(0, 0, 0, 0.3) 0%,
            transparent 70%
          );
          border-radius: 50%;
          filter: blur(8px);
          animation: shadowPulse 3s ease-in-out infinite;
        }

        @keyframes shadowPulse {
          0%,
          100% {
            transform: translateX(-50%) scale(1);
            opacity: 0.3;
          }
          50% {
            transform: translateX(-50%) scale(1.2);
            opacity: 0.5;
          }
        }

        /* Card Animation */
        @keyframes cardSlideUp {
          from {
            opacity: 0;
            transform: translateY(50px) rotateX(-10deg);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotateX(0deg);
          }
        }

        .login-card {
          animation: cardSlideUp 1s ease-out 0.5s both;
          transform-style: preserve-3d;
        }

        /* Interactive Hover Effects */
        .monkey-main:hover {
          transform: translateY(-10px) rotateY(5deg) scale(1.05);
          filter: drop-shadow(0 20px 40px rgba(255, 193, 7, 0.4));
        }

        /* Sparkle Effect */
        .sparkle-container {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
          overflow: hidden;
        }

        @keyframes sparkle {
          0% {
            opacity: 0;
            transform: translateY(0px) scale(0);
          }
          50% {
            opacity: 1;
            transform: translateY(-20px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-40px) scale(0);
          }
        }

        .sparkle {
          position: absolute;
          width: 4px;
          height: 4px;
          background: #ffd700;
          border-radius: 50%;
          animation: sparkle 2s infinite;
        }

        .sparkle:nth-child(1) {
          left: 20%;
          animation-delay: 0s;
        }
        .sparkle:nth-child(2) {
          left: 40%;
          animation-delay: 0.5s;
        }
        .sparkle:nth-child(3) {
          left: 60%;
          animation-delay: 1s;
        }
        .sparkle:nth-child(4) {
          left: 80%;
          animation-delay: 1.5s;
        }

        /* Loading State Enhancement */
        .loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(
            circle,
            rgba(255, 193, 7, 0.2) 0%,
            transparent 70%
          );
          border-radius: 50%;
          animation: loadingPulse 1s ease-in-out infinite;
        }

        @keyframes loadingPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.3);
            opacity: 0.8;
          }
        }
      `}</style>

      <main
        className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat px-4 transition-all duration-1000 ease-in-out"
        style={{
          backgroundImage: `url('${backgroundImages[currentBgIndex]}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Wrapper for monkey + login */}
        <div className="flex flex-col items-center justify-center gap-[-10px] relative">
          {/* 3D Animated Monkey */}
          <div className="monkey-3d-container -mb-18 relative">
            <div
              className={`monkey-main relative cursor-pointer select-none 
                monkey-${monkeyState}`}
              onClick={() => {
                if (!isLoading) {
                  setMonkeyState("waving");
                  setTimeout(() => setMonkeyState("idle"), 2000);
                }
              }}
            >
              <img
                src="/images/WonderlaMonkeyBGRemover.png"
                alt="Wonderla Monkey"
                className="w-80 h-auto object-contain relative z-10"
                draggable="false"
                style={{
                  filter: `drop-shadow(0 15px 35px rgba(0,0,0,0.3)) 
                           drop-shadow(0 5px 15px rgba(255,193,7,0.2))`,
                }}
              />

              {/* Loading Overlay */}
              {isLoading && <div className="loading-overlay"></div>}

              {/* Sparkle Effects for Success */}
              {monkeyState === "dancing" && (
                <div className="sparkle-container">
                  <div className="sparkle"></div>
                  <div className="sparkle"></div>
                  <div className="sparkle"></div>
                  <div className="sparkle"></div>
                </div>
              )}
            </div>

            {/* Enhanced Shadow */}
            <div className="monkey-shadow"></div>
          </div>

          {/* Login Card with 3D perspective */}
          <section className="w-full max-w-md bg-white/90 p-8 rounded-2xl shadow-2xl login-card  border border-white/20">
            {/* Wonderla Logo */}
            <div className="flex justify-center mb-6">
              <img
                src="/images/WONDERLA.NS_BIG.png"
                alt="Wonderla Logo"
                className="w-40 h-auto object-contain"
              />
            </div>

            {error && (
              <p className="text-center text-red-600 mb-4 animate-pulse font-medium">
                {error}
              </p>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Username */}
              <label className="relative block">
                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg transition-colors duration-200" />
                <input
                  type="text"
                  placeholder="Username"
                  value={UserName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                  disabled={isLoading}
                  autoFocus
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 focus:outline-none transition-all duration-300 transform focus:scale-105"
                />
              </label>

              {/* Password */}
              <label className="relative block">
                <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg transition-colors duration-200" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={Password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="w-full pl-10 pr-10 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 focus:outline-none transition-all duration-300 transform focus:scale-105"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-yellow-600 transition-all duration-200 hover:scale-110"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  tabIndex={-1}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-semibold py-3 rounded-lg shadow-lg transition-all duration-300 disabled:opacity-60 transform hover:scale-105 hover:shadow-xl active:scale-95"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Logging in...
                  </span>
                ) : (
                  "Login"
                )}
              </button>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
