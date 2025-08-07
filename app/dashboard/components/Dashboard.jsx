"use client";

import { UserContext } from "@/app/context/UserContext";
import React, { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const Dashboard = () => {
  const { user } = useContext(UserContext);
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Mock data
  const stats = {
    totalItems: 1247,
    activeTransactions: 23,
    completedToday: 15,
    pendingApprovals: 8,
    lowStockItems: 12,
    recentActivity: [
      {
        action: "Item Added",
        item: "Hammer Set",
        time: "2 hours ago",
        status: "success",
      },
      {
        action: "Transaction",
        item: "Drill Machine",
        time: "4 hours ago",
        status: "pending",
      },
      {
        action: "Stock Alert",
        item: "Safety Gloves",
        time: "6 hours ago",
        status: "warning",
      },
    ],
  };

  // Icon SVGs (replace with your preferred icon library if needed)
  const icons = {
    inventory: (
      <svg
        className="w-7 h-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </svg>
    ),
    receipt: (
      <svg
        className="w-7 h-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M8 21h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2z" />
        <path d="M8 10h8M8 14h6" />
      </svg>
    ),
    check: (
      <svg
        className="w-7 h-7 text-orange-500"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M5 13l4 4L19 7" />
      </svg>
    ),
    warning: (
      <svg
        className="w-7 h-7 text-red-500"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M12 9v2m0 4h.01M21 12A9 9 0 1 1 3 12a9 9 0 0 1 18 0z" />
      </svg>
    ),
    business: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </svg>
    ),
    badge: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M6 21v-2a4 4 0 0 1 4-4h0a4 4 0 0 1 4 4v2" />
      </svg>
    ),
    speed: (
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M12 21a9 9 0 1 1 9-9" />
        <path d="M12 3v6l4 2" />
      </svg>
    ),
    timeline: (
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    info: (
      <svg
        className="w-5 h-5 text-blue-500"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
    ),
    refresh: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M4 4v5h.582M20 20v-5h-.581M5.635 19A9 9 0 1 1 19 5.635" />
      </svg>
    ),
    assessment: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 17v-6M15 17v-2" />
      </svg>
    ),
    notifications: (
      <svg
        className="w-5 h-5 text-blue-500"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  };

  const StatCard = ({ title, value, icon, color, subtitle, progress }) => (
    <div className="rounded-2xl shadow-xl border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:bg-white/20 p-6 h-full cursor-pointer">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-3xl font-bold text-gray-800 mb-1">{value}</div>
          <div className="text-gray-600 font-medium text-base mb-1">
            {title}
          </div>
          {subtitle && <div className="text-xs text-gray-500">{subtitle}</div>}
        </div>
        <div
          className="flex items-center justify-center rounded-full shadow-lg"
          style={{
            background: color + "22",
            boxShadow: `0 4px 20px ${color}40`,
          }}
        >
          <div
            className="w-14 h-14 flex items-center justify-center"
            style={{ color }}
          >
            {icon}
          </div>
        </div>
      </div>
      {progress !== undefined && (
        <div className="mt-2">
          <div className="w-full bg-gray-200 rounded-full h-1.5 mb-1">
            <div
              className="h-1.5 rounded-full"
              style={{ width: `${progress}%`, background: color }}
            ></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {progress}% of target
          </div>
        </div>
      )}
    </div>
  );

  const TransactionCard = ({ title, description, icon, color, route, disabled = false }) => (
    <div 
      className={`rounded-2xl shadow-xl border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:bg-white/20 p-6 h-full cursor-pointer ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      onClick={() => !disabled && router.push(route)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="text-xl font-bold text-gray-800 mb-2">{title}</div>
          <div className="text-gray-600 text-sm mb-3">{description}</div>
          <button 
            className={`px-4 py-2 rounded-lg font-medium transition-all cursor-pointer ${
              disabled 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                : 'bg-yellow-300 text-gray-800 hover:bg-yellow-400'
            }`}
            disabled={disabled}
          >
            {disabled ? 'Coming Soon' : 'Access'}
          </button>
        </div>
        <div
          className="flex items-center justify-center rounded-full shadow-lg ml-4"
          style={{
            background: color + "22",
            boxShadow: `0 4px 20px ${color}40`,
          }}
        >
          <div
            className="w-14 h-14 flex items-center justify-center"
            style={{ color }}
          >
            {icon}
          </div>
        </div>
      </div>
    </div>
  );

  const ProfileCard = () => (
    <div className="rounded-2xl shadow-xl border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:bg-white/20 p-6 h-full">
      <div className="text-lg font-semibold text-gray-800 mb-6">
        Profile Overview
      </div>
      <div className="flex items-center mb-6">
        <div className="w-20 h-20 rounded-full bg-yellow-300 text-gray-800 flex items-center justify-center text-4xl font-bold mr-4">
          {(user?.Username || "U").charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="text-lg font-semibold text-gray-800">
            {user?.Username || "User"}
          </div>
          <div className="flex items-center gap-2 mt-2">
            {icons.badge}
            <span className="text-gray-600 text-sm">
              {user?.RoleName || "User"}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            {icons.business}
            <span className="text-gray-600 text-sm">
              {user?.BranchName || "Branch"}
            </span>
          </div>
        </div>
      </div>
      <div className="border-b border-white/20 mb-6"></div>
      <div className="flex gap-2 flex-wrap">
        <span className="flex items-center gap-1 bg-green-100 text-green-600 text-xs font-semibold px-2 py-0.5 rounded">
          {icons.speed} Active User
        </span>
        <span className="flex items-center gap-1 bg-blue-100 text-blue-600 text-xs font-semibold px-2 py-0.5 rounded">
          {icons.timeline} Online
        </span>
      </div>
    </div>
  );

  // Check user role
  const isSuperAdmin = user?.RoleID === 5;
  const isAdmin = user?.RoleID === 3;
  const isTransactionUser = isSuperAdmin || isAdmin;

  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gradient-to-br from-gray-100 to-blue-100">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 gap-4">
          <div>
            <div className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
              Welcome back, {user?.Username || "User"}! 👋
            </div>
            <div className="flex items-center gap-2 flex-wrap text-gray-600 text-base font-medium">
              {icons.business}
              {isTransactionUser ? "Transaction Dashboard" : "Dashboard"}
              <span className="inline-block bg-yellow-300 text-gray-800 text-xs font-semibold px-2 py-0.5 rounded ml-2">
                {user?.RoleName || "User"}
              </span>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-gray-600 text-sm mb-1">
              {currentTime.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <div className="text-lg font-semibold text-gray-800">
              {currentTime.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Role-based Content */}
      {isTransactionUser ? (
        <>
          {/* Stats Grid for Transaction Users */}
          {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Items"
              value={stats.totalItems.toLocaleString()}
              icon={icons.inventory}
              color="#4CAF50"
              subtitle="In inventory"
              progress={78}
            />
            <StatCard
              title="Active Transactions"
              value={stats.activeTransactions}
              icon={icons.receipt}
              color="#2196F3"
              subtitle="In progress"
              progress={65}
            />
            <StatCard
              title="Completed Today"
              value={stats.completedToday}
              icon={icons.check}
              color="#FF9800"
              subtitle="Successful"
              progress={85}
            />
            <StatCard
              title="Pending Approvals"
              value={stats.pendingApprovals}
              icon={icons.warning}
              color="#F44336"
              subtitle="Require attention"
            />
          </div> */}

          {/* Transaction Navigation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <TransactionCard
              title="Stock Issue"
              description="Issue tools and equipment to contractors and employees"
              icon={icons.receipt}
              color="#2196F3"
              route="/Transaction/Stockissue"
            />
            <TransactionCard
              title="Stock Return"
              description="Process returns of issued tools and equipment"
              icon={icons.check}
              color="#4CAF50"
              route="/Transaction/IssueList"
            />
            <TransactionCard
              title="Stock Entry"
              description="Add new items to inventory and update stock levels"
              icon={icons.inventory}
              color="#FF9800"
              route="/Transaction/Stockentry"
            />
            <TransactionCard
              title="Stock Transfer"
              description="Transfer items between different locations"
              icon={icons.business}
              color="#9C27B0"
              route="/Transaction/StockTransfer"
            />
            <TransactionCard
              title="Service Entry"
              description="Record maintenance and service activities"
              icon={icons.assessment}
              color="#607D8B"
              route="/Transaction/ServiceEntry"
            />
            <TransactionCard
              title="Write Off"
              description="Remove damaged or obsolete items from inventory"
              icon={icons.warning}
              color="#F44336"
              route="/Transaction/WriteOff"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ProfileCard />

            {/* Recent Activity */}
            {/* <div className="rounded-2xl shadow-xl border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:bg-white/20 p-6 h-full"> */}
              {/* <div className="flex justify-between items-center mb-6">
                <div className="text-lg font-semibold text-gray-800">
                  Recent Activity
                </div>
                <button className="p-2 rounded-full hover:bg-gray-200 transition-colors text-gray-600">
                  {icons.refresh}
                </button>
              </div> */}
              {/* <div className="flex flex-col gap-4">
                {stats.recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center p-3 rounded-xl bg-white/10 border border-white/10 transition-all duration-300 hover:bg-white/20 hover:translate-x-1"
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center mr-3 ${
                        activity.status === "success"
                          ? "bg-green-500"
                          : activity.status === "warning"
                          ? "bg-orange-500"
                          : "bg-blue-500"
                      }`}
                    >
                      {activity.status === "success"
                        ? icons.check
                        : activity.status === "warning"
                        ? icons.warning
                        : icons.info}
                    </div>
                    <div className="flex-1">
                      <div className="text-gray-800 font-medium text-sm">
                        {activity.action}
                      </div>
                      <div className="text-xs text-gray-500">
                        {activity.item} • {activity.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div> */}
              {/* <button className="w-full mt-4 border border-white/30 text-gray-800 font-medium rounded-lg py-2 hover:border-yellow-300 hover:bg-yellow-100/30 transition-all">
                View All Activity
              </button> */}
            {/* </div> */}

            {/* Quick Actions & Alerts */}
            {/* <div className="rounded-2xl shadow-xl border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:bg-white/20 p-6 h-full"> */}
              {/* <div className="text-lg font-semibold text-gray-800 mb-6">
                Quick Actions & Alerts
              </div> */}
              {/* Alerts */}
              {/* <div className="mb-6">
                <div className="p-3 rounded-xl bg-red-100 border border-red-200 mb-3">
                  <div className="flex items-center gap-2 mb-1">
                    {icons.warning}
                    <span className="text-red-600 font-semibold text-sm">
                      Low Stock Alert
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {stats.lowStockItems} items are running low in stock
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-blue-100 border border-blue-200">
                  <div className="flex items-center gap-2 mb-1">
                    {icons.notifications}
                    <span className="text-blue-600 font-semibold text-sm">
                      Pending Approvals
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {stats.pendingApprovals} transactions need your approval
                  </div>
                </div>
              </div> */}
              {/* <div className="border-b border-white/20 mb-6"></div> */}
              {/* Quick Action Buttons */}
              {/* <div className="flex flex-col gap-3">
                <button 
                  className="flex items-center justify-center gap-2 bg-yellow-300 text-gray-800 font-semibold rounded-lg py-2 hover:bg-yellow-400 transition-all"
                  onClick={() => router.push('/Transaction/Stockissue')}
                >
                  {icons.receipt} New Stock Issue
                </button>
                <button 
                  className="flex items-center justify-center gap-2 border border-white/30 text-gray-800 font-medium rounded-lg py-2 hover:border-yellow-300 hover:bg-yellow-100/30 transition-all"
                  onClick={() => router.push('/Reports/StockSummaryReport')}
                >
                  {icons.assessment} View Reports
                </button>
              </div> */}
            {/* </div> */}
          </div>
        </>
      ) : (
        /* Simplified Dashboard for Other Roles */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ProfileCard />
          
          {/* Time and Status Card */}
          {/* <div className="rounded-2xl shadow-xl border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:bg-white/20 p-6 h-full">
            <div className="text-lg font-semibold text-gray-800 mb-6">
              Current Status
            </div>
            <div className="text-center mb-6">
              <div className="text-4xl font-bold text-gray-800 mb-2">
                {currentTime.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </div>
              <div className="text-gray-600 text-sm">
                {currentTime.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
            </div>
            <div className="border-b border-white/20 mb-6"></div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-100">
                <span className="text-green-600 font-medium">Status</span>
                <span className="text-green-600 font-semibold">Active</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-100">
                <span className="text-blue-600 font-medium">Last Login</span>
                <span className="text-blue-600 font-semibold">Today</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-100">
                <span className="text-yellow-600 font-medium">Session</span>
                <span className="text-yellow-600 font-semibold">Online</span>
              </div>
            </div>
          </div> */}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
