"use client";

import { useEffect, useState, useContext } from "react";
import { useRouter } from "next/navigation";
// Removed all MUI imports
import axios from "axios";

import Dashboard from "../dashboard/components/Dashboard";
import { UserContext } from "../context/UserContext";
import { APIURL } from "@/config/config";

export default function DashboardPage() {
  const router = useRouter();
  const { user, setUser, branch, setBranch } = useContext(UserContext);
  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [isAppBarTransparent, setIsAppBarTransparent] = useState(false);
  const [branches, setBranches] = useState([]);
  // State for sidebar dropdowns
  const [openMenus, setOpenMenus] = useState({
    masters: false,
    transaction: false,
    reports: false,
  });

  // Function to toggle dropdowns
  const toggleMenu = (menu) => {
    setOpenMenus((prev) => ({
      masters: menu === "masters" ? !prev.masters : false,
      transaction: menu === "transaction" ? !prev.transaction : false,
      reports: menu === "reports" ? !prev.reports : false,
    }));
  };

  // Glassmorphism styles (for reference, now using Tailwind)
  // const glassmorphismStyles = {
  //   background: "rgba(255, 255, 255, 0.1)",
  //   backdropFilter: "blur(10px)",
  //   WebkitBackdropFilter: "blur(10px)",
  //   border: "1px solid rgba(255, 255, 255, 0.2)",
  //   borderRadius: "16px",
  //   boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
  // };

  useEffect(() => {
    axios
      .get(`${APIURL}/GetAllBranches`)
      .then((res) => {
        const branchListRaw = Array.isArray(res.data?.data)
          ? res.data.data
          : res.data;
        // Only allow branches the user has access to
        let allowedBranches = branchListRaw;
        if (user && user.UserBranchMapping) {
          const allowedBranchIds = user.UserBranchMapping.map(
            (b) => b.BranchID
          );
          allowedBranches = branchListRaw.filter((b) =>
            allowedBranchIds.includes(b.ID)
          );
        }
        const branchList = allowedBranches.map((b) => ({
          id: b.ID,
          code: b.BranchCode,
          name: b.BranchName,
        }));
        setBranches(branchList);
        // Set default branch code in dropdown to logged-in user's branch
        if (
          user &&
          user.BranchID &&
          (!branch || !branchList.some((b) => b.code === branch))
        ) {
          const userBranch = branchList.find((b) => b.id === user.BranchID);
          if (userBranch) {
            setBranch(userBranch.code);
            setUser({
              ...user,
              BranchName: userBranch.name,
            });
          }
        }
      })
      .catch((err) => {
        setBranches([]);
      });
  }, [user]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsAppBarTransparent(true);
      } else {
        setIsAppBarTransparent(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [router]);

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (!token || !storedUser) {
      router.replace('/login');
      return;
    }
    
    try {
      const parsedUser = JSON.parse(storedUser);
      if (!parsedUser) {
        localStorage.clear();
        router.replace('/login');
      }
    } catch (error) {
      localStorage.clear();
      router.replace('/login');
    }
  }, [router]);

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div
          className="rounded-2xl px-8 py-12 text-center shadow-xl border border-white/20 bg-white/10 backdrop-blur-md"
          style={{ minWidth: "320px" }}
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Loading...
          </h2>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard branch={branch} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      {/* Main Content Area */}
      <div className="flex-grow pt-20 pb-8 px-4 min-h-[calc(100vh-80px)]">
        <div className="max-w-screen-xl mx-auto">
          <div className="rounded-2xl p-8 min-h-[600px] border border-white/20 bg-white/10 backdrop-blur-md shadow-xl">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
