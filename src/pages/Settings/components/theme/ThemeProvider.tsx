import { modeAtom, themeAtom } from "@/store/themeAtoms";
import { useAtomValue } from "jotai";
import React, { useEffect, useState } from "react";

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const theme = useAtomValue(themeAtom);
  const mode = useAtomValue(modeAtom);
  const [error, setError] = useState<string | null>(null);

  // 应用主题
  useEffect(() => {
    const loadTheme = async () => {
      // 动态导入主题
      switch (theme) {
        case "default":
          await import("@/styles/themes/default.css");
          break;
        case "Bubblegum":
          await import("@/styles/themes/Bubblegum.css");

          // if (mode === "dark") {
          //   Object.entries(BubblegumDark).forEach(([key, value]) => {
          //     document.documentElement.style.setProperty(key, value);
          //   });
          // } else {
          //   Object.entries(BubblegumLight).forEach(([key, value]) => {
          //     document.documentElement.style.setProperty(key, value);
          //   });
          // }
          break;
        case "MochaMousse":
          await import("@/styles/themes/MochaMousse.css");
          break;
        case "Perpetuity":
          await import("@/styles/themes/Perpetuity.css");
          break;
        case "紫色1":
          await import("@/styles/themes/customs/紫色1.css");
          break;
        default:
          await import("@/styles/themes/default.css");
          console.error(`主题 "${theme}" 不存在，已回退到默认主题。`);
          setError(`主题 "${theme}" 不存在，已回退到默认主题。`);
          return;
      }

      setError(null);
    };

    loadTheme();
  }, [theme]);

  // 应用暗色模式
  useEffect(() => {
    if (mode === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [mode]);

  return (
    <>
      {error && (
        <div
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            backgroundColor: "#f8d7da",
            color: "#721c24",
            padding: "10px 15px",
            borderRadius: "4px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            zIndex: 9999,
            animation: "fadeIn 0.3s ease-in-out",
          }}
        >
          {error}
        </div>
      )}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
      {children}
    </>
  );
};
