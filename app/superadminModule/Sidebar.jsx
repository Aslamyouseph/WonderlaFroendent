import React, { useContext } from "react";
import { UserContext } from "@/app/context/UserContext";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Boxes,
  UserPlus,
  Settings,
  ShoppingBag,
  ShoppingCart,
  MapPin,
  GitBranch,
  Receipt,
  Package,
  Store,
  ArrowRightLeft,
  Wrench,
  X,
  BarChart3,
  FileText,
  HardHat,
  Trash2,
  History,
  Activity,
  ChevronDown,
  ChevronUp,
  FileX,
  ClipboardList,
  RotateCcw,
} from "lucide-react";

const pageNameToKey = {
  Dashboard: "dashboard",
  "User Management": "users",
  Branch: "branch",
  Location: "location",
  Contractor: "Contractor",
  Items: "Items",
  ItemType: "itemType",
};

const pageNameToRoute = {
  Branch: "/Masters/Branch",
  "User Management": "/Masters/usermanagement",
  Dashboard: "/superadminModule",

  Location: "/Masters/Locations",
  Contractor: "/Masters/Contractor",
  Items: "/Masters/Items",
  "Item Type": "/Masters/ItemType",
};

const masterPageNames = [
  "Branch",
  "User Management",

  "Location",
  "Contractor",
  "Items",
  "Item Type",
];

function canViewPage(pageName) {
  if (typeof window === "undefined") return false;
  const userStr = localStorage.getItem("user");
  if (!userStr) return false;
  const user = JSON.parse(userStr);
  if (!user.UserRights) return false;
  const page = user.UserRights.find((r) => r.Name === pageName);
  return page ? page.IsView === 1 : false;
}

const Sidebar = ({
  user,
  openMenus,
  toggleMenu,
  toggleDrawer,
  branch,
  setBranch,
  branches,
  locations,
  selectedLocation,
  setSelectedLocation,
  handleLogout,
}) => {
  const {
    user: contextUser,
    branches: contextBranches,
    locations: contextLocations,
  } = useContext(UserContext);
  const router = useRouter();
  const pathname = usePathname();

  // Use context values if props are not available
  const branchesToUse = branches || contextBranches || [];
  const locationsToUse = locations || contextLocations || [];

  // Find the selected location object
  const selectedLocationObj = locationsToUse.find(
    (loc) =>
      (typeof loc === "object"
        ? loc.id || loc.ID || loc.Name || loc.name
        : loc) === selectedLocation ||
      (typeof loc === "string" ? loc : loc.Name || loc.name) ===
        selectedLocation
  );
  const selectedLocationType = selectedLocationObj?.Type;

  const isSuperAdmin = contextUser?.RoleID === 3;
  const canViewUserManagement =
    isSuperAdmin ||
    contextUser?.UserRights?.find((r) => r.Name === "User Management")
      ?.IsView === 1;
  const canViewBranch =
    isSuperAdmin ||
    contextUser?.UserRights?.find((r) => r.Name === "Branch")?.IsView === 1;
  const canViewLocation =
    isSuperAdmin ||
    contextUser?.UserRights?.find((r) => r.Name === "Location")?.IsView === 1;
  const canViewContractor =
    isSuperAdmin ||
    contextUser?.UserRights?.find((r) => r.Name === "Contractor")?.IsView === 1;
  const canViewItems =
    isSuperAdmin ||
    contextUser?.UserRights?.find((r) => r.Name === "Items")?.IsView === 1;
  const canViewItemType =
    isSuperAdmin ||
    contextUser?.UserRights?.find((r) => r.Name === "ItemType")?.IsView === 1;

  // Transaction and Reports menu items must be defined before allowedRoutes
  const transactionMenuItems = [
    {
      id: "StockEntry",
      label: "Stock Entry",
      icon: <Package className="w-5 h-5" />,
      route: "/Transaction/Stockentry",
      routeName: "Stock Entry",
    },
    {
      id: "stockIssue",
      label: "Stock Issue",
      icon: <Store className="w-5 h-5" />,
      route: "/Transaction/Stockissue",
      routeName: "Stock Issue",
    },
    {
      id: "stockTransfer",
      label: "Stock Transfer",
      icon: <ArrowRightLeft className="w-5 h-5" />,
      route: "/Transaction/StockTransfer",
      routeName: "Stock Transfer",
    },
    {
      id: "stockTransferSub",
      label: "Stock Transfer Sub",
      icon: <ArrowRightLeft className="w-5 h-5" />,
      route: "/Transaction/StockTransferSub",
      routeName: "StockTransferSub",
    },
     {
      id: "TransferReturnList",
      label: "Transfer Return List",
      icon: <RotateCcw className="w-5 h-5" />,
      route: "/Transaction/TransferReturnList",
      routeName: "Transfer ReturnList",
    },
    {
      id: "serviceEntry",
      label: "Service Entry",
      icon: <Wrench className="w-5 h-5" />,
      route: "/Transaction/ServiceEntry",
      routeName: "Service Entry",
    },
    {
      id: "writeOff",
      label: "Write-off",
      icon: <FileX className="w-5 h-5" />,
      route: "/Transaction/WriteOff",
      routeName: "Write-off",
    },
    {
      id: "IssuseList",
      label: "Issuse List",
      icon: <ClipboardList className="w-5 h-5" />,
      route: "/Transaction/IssueList",
      routeName: "IssuseList",
    },
    {
      id: "ServiceList",
      label: "Service List",
      icon: <Wrench className="w-5 h-5" />,
      route: "/Transaction/ServiceList",
      routeName: "ServiceList",
    },
  ];

  const reportsMenuItems = [
    {
      id: "StockSummaryReport",
      label: "Stock Summary Report",
      icon: <FileText className="w-5 h-5" />,
      route: "/Reports/StockSummaryReport",
      routeName: "Stock Summary Report ",
    },
    {
      id: "ItemWiseStockReport",
      label: "Item-Wise Stock Report",
      icon: <Package className="w-5 h-5" />,
      route: "/Reports/ItemWiseStockReport",
      routeName: "Item-Wise Stock Report ",
    },
    {
      id: "ContractorWiseToolUsageReport",
      label: "ContractorWise Tool Report",
      icon: <HardHat className="w-5 h-5" />,
      route: "/Reports/ContractorWiseToolUsageReport",
      routeName: "Contractor-Wise Tool Usage Report ",
    },
    {
      id: "IssueTransactionReport",
      label: "Issue Transaction Report",
      icon: <Receipt className="w-5 h-5" />,
      route: "/Reports/IssueTransactionReport",
      routeName: "Issue Transaction Report ",
    },
    {
      id: "ReturnTransactionReport",
      label: "Return Transaction Report",
      icon: <Trash2 className="w-5 h-5" />,
      route: "/Reports/ReturnTransactionReport",
      routeName: " Return Transaction Report ",
    },
    // {
    //   id: "PendingReturnReport",
    //   label: "Pending Return Report",
    //   icon: <X className="w-5 h-5" />,
    //   route: "/Reports/PendingReturnReport",
    //   routeName: " Pending Return Report ",
    // },
    {
      id: "ToolsUnderServiceReport",
      label: "Tools Under Service Report",
      icon: <Wrench className="w-5 h-5" />,
      route: "/Reports/ToolsUnderServiceReport",
      routeName: " Tools Under Service Report ",
    },
    {
      id: "ServiceHistoryReport",
      label: "Service History Report",
      icon: <History className="w-5 h-5" />,
      route: "/Reports/ServiceHistoryReport",
      routeName: " Service History Report ",
    },
    {
      id: "WriteOffReport",
      label: "Write-Off Report",
      icon: <X className="w-5 h-5" />,
      route: "/Reports/WriteOffReport",
      routeName: " Write-Off Report ",
    },
    {
      id: "TransferMovementReport",
      label: "Transfer Movement Report",
      icon: <ArrowRightLeft className="w-5 h-5" />,
      route: "/Reports/TransferMovementReport",
      routeName: " Transfer Movement Report ",
    },
    {
      id: "ItemMovementHistory",
      label: "Item Movement History",
      icon: <Activity className="w-5 h-5" />,
      route: "/Reports/ItemMovementHistory",
      routeName: " Item Movement History ",
    },
  ];

  // Normalize route names for comparison
  const allowedRoutes = isSuperAdmin
    ? transactionMenuItems
        .map((item) => item.routeName.trim())
        .concat(reportsMenuItems.map((item) => item.routeName.trim()))
    : Array.isArray(contextUser?.UserRights)
    ? contextUser.UserRights.filter((r) => r.IsView === 1).map(
        (r) => r.RouteName.trim()
      )
    : [];

  const canViewDashboard =
    isSuperAdmin ||
    (Array.isArray(contextUser?.UserRights)
      ? contextUser.UserRights.some(
          (r) => r.Name === "Dashboard" && r.IsView === 1
        )
      : false);

  // Transactions menu items
  let filteredTransactionMenuItems = isSuperAdmin
    ? transactionMenuItems
    : transactionMenuItems.filter((item) =>
        allowedRoutes.some(
          (route) =>
            typeof route === "string" &&
            typeof item.routeName === "string" &&
            route.trim() === item.routeName.trim()
        )
      );
  // If selected location Type == 2, only show Stock Transfer
  if (selectedLocationType === 2) {
    filteredTransactionMenuItems = filteredTransactionMenuItems.filter(
      (item) => item.id === "stockTransfer"
    );
  }

  // Normalize route names for comparison
  const filteredReportsMenuItems = isSuperAdmin
    ? reportsMenuItems
    : reportsMenuItems.filter((item) =>
        allowedRoutes.includes(item.routeName.trim())
      );

  // Handle dropdown toggle with auto-close behavior
  const handleDropdownToggle = (menuName) => {
    // Close all other dropdowns first
    const allMenus = ["masters", "transaction", "reports"];
    allMenus.forEach((menu) => {
      if (menu !== menuName && openMenus[menu]) {
        toggleMenu(menu);
      }
    });
    // Then toggle the current menu
    toggleMenu(menuName);
  };

  return (
    <div className="w-[280px] h-[140%] bg-white/15 backdrop-blur-2xl border border-white/20 rounded-none flex flex-col select-none">
      {/* Header */}
      <div className="p-6 border-b border-white/10 flex items-center justify-between flex-shrink-0">
        {toggleDrawer && (
          <button
            onClick={toggleDrawer(false)}
            className="text-gray-600 hover:text-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Branch, Location controls for <=850px */}
      <div className="max-[850px]:flex hidden flex-col gap-3 p-4 border-b border-white/20">
        {/* Branch Selector */}
        <div className="w-full">
          <label
            htmlFor="branch-select-sidebar"
            className="block text-gray-700 text-sm font-medium mb-2"
          >
            Branch
          </label>
          <select
            id="branch-select-sidebar"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-lg text-gray-800 text-sm outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 px-3 py-2 transition-all duration-200 hover:bg-gray-50"
            style={{
              backgroundColor: "white",
              color: "#1f2937",
              WebkitAppearance: "auto",
              MozAppearance: "auto",
              appearance: "auto",
            }}
          >
            <option value="" className="text-gray-500 bg-white">
              Select Branch
            </option>
            {branchesToUse?.map((branchOption) => (
              <option
                key={branchOption.id}
                value={branchOption.code}
                className="text-gray-800 bg-white"
                style={{ backgroundColor: "white", color: "#1f2937" }}
              >
                {branchOption.name}
              </option>
            ))}
          </select>
        </div>
        {/* Location Selector */}
        <div className="w-full">
          <label
            htmlFor="location-select-sidebar"
            className="block text-gray-700 text-sm font-medium mb-2"
          >
            Location
          </label>
          <select
            id="location-select-sidebar"
            value={selectedLocation?.LocationId || ""}
            onChange={(e) => {
              const selected = locationsToUse.find(
                (loc) => String(loc.LocationId) === e.target.value
              );
              setSelectedLocation(selected);
            }}
            className="w-full bg-white border border-gray-300 rounded-lg text-gray-800 text-sm outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 px-3 py-2 transition-all duration-200 hover:bg-gray-50"
            style={{
              backgroundColor: "white",
              color: "#1f2937",
              WebkitAppearance: "auto",
              MozAppearance: "auto",
              appearance: "auto",
            }}
          >
            <option value="" className="text-gray-500 bg-white">
              Select Location
            </option>
            {locationsToUse?.map((loc) => (
              <option
                key={loc.LocationId}
                value={loc.LocationId}
                className="text-gray-800 bg-white"
                style={{ backgroundColor: "white", color: "#1f2937" }}
              >
                {loc.LocationName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1">
        <ul className="px-2 py-4 flex flex-col gap-2">
          {/* Dashboard */}
          {canViewDashboard && (
            <li>
              <button
                onClick={() => {
                  router.push("/superadminModule");
                  if (toggleDrawer) toggleDrawer(false)();
                }}
                className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border
                   ${
                     pathname === "/superadminModule"
                       ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                       : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                   }`}
              >
                <span
                  className={`mr-3 ${
                    pathname === "/superadminModule"
                      ? "text-yellow-600"
                      : "text-gray-600"
                  }`}
                >
                  <LayoutDashboard className="w-5 h-5" />
                </span>
                <span
                  className={`text-sm font-medium ${
                    pathname === "/superadminModule"
                      ? "text-gray-900 font-semibold"
                      : "text-gray-600"
                  }`}
                >
                  Dashboard
                </span>
              </button>
            </li>
          )}

          {/* Masters Dropdown */}
          <li>
            <button
              onClick={() => handleDropdownToggle("masters")}
              className="w-full flex items-center rounded-xl p-3 mb-2 text-gray-600 hover:bg-gray-100/10 transition-all duration-300"
            >
              <span className="mr-3">
                <Boxes className="w-5 h-5" />
              </span>
              <span className="text-sm font-medium flex-1 text-left">
                Masters
              </span>
              {openMenus.masters ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ${
                openMenus.masters ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="ml-4 flex flex-col gap-1">
                {canViewBranch && (
                  <button
                    onClick={() => {
                      router.push(pageNameToRoute["Branch"]);
                      if (toggleDrawer) toggleDrawer(false)();
                    }}
                    className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border ${
                      pathname === pageNameToRoute["Branch"]
                        ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                        : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                    }`}
                  >
                    <span
                      className={`mr-3 ${
                        pathname === pageNameToRoute["Branch"]
                          ? "text-yellow-600"
                          : "text-gray-600"
                      }`}
                    >
                      <GitBranch className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        pathname === pageNameToRoute["Branch"]
                          ? "text-gray-900 font-semibold"
                          : "text-gray-600"
                      }`}
                    >
                      Branch
                    </span>
                  </button>
                )}
                {canViewLocation && (
                  <button
                    onClick={() => {
                      router.push(pageNameToRoute["Location"]);
                      if (toggleDrawer) toggleDrawer(false)();
                    }}
                    className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border ${
                      pathname === pageNameToRoute["Location"]
                        ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                        : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                    }`}
                  >
                    <span
                      className={`mr-3 ${
                        pathname === pageNameToRoute["Location"]
                          ? "text-yellow-600"
                          : "text-gray-600"
                      }`}
                    >
                      <MapPin className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        pathname === pageNameToRoute["Location"]
                          ? "text-gray-900 font-semibold"
                          : "text-gray-600"
                      }`}
                    >
                      Location
                    </span>
                  </button>
                )}
                {canViewUserManagement && (
                  <button
                    onClick={() => {
                      router.push(pageNameToRoute["User Management"]);
                      if (toggleDrawer) toggleDrawer(false)();
                    }}
                    className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border ${
                      pathname === pageNameToRoute["User Management"]
                        ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                        : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                    }`}
                  >
                    <span
                      className={`mr-3 ${
                        pathname === pageNameToRoute["User Management"]
                          ? "text-yellow-600"
                          : "text-gray-600"
                      }`}
                    >
                      <UserPlus className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        pathname === pageNameToRoute["User Management"]
                          ? "text-gray-900 font-semibold"
                          : "text-gray-600"
                      }`}
                    >
                      User Management
                    </span>
                  </button>
                )}

                {canViewContractor && (
                  <button
                    onClick={() => {
                      router.push(pageNameToRoute["Contractor"]);
                      if (toggleDrawer) toggleDrawer(false)();
                    }}
                    className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border ${
                      pathname === pageNameToRoute["Contractor"]
                        ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                        : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                    }`}
                  >
                    <span
                      className={`mr-3 ${
                        pathname === pageNameToRoute["Contractor"]
                          ? "text-yellow-600"
                          : "text-gray-600"
                      }`}
                    >
                      <Settings className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        pathname === pageNameToRoute["Contractor"]
                          ? "text-gray-900 font-semibold"
                          : "text-gray-600"
                      }`}
                    >
                      Contractor
                    </span>
                  </button>
                )}
                {canViewItemType && (
                  <button
                    onClick={() => {
                      router.push(pageNameToRoute["Item Type"]);
                      if (toggleDrawer) toggleDrawer(false)();
                    }}
                    className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border ${
                      pathname === pageNameToRoute["Item Type"]
                        ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                        : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                    }`}
                  >
                    <span
                      className={`mr-3 ${
                        pathname === pageNameToRoute["Item Type"]
                          ? "text-yellow-600"
                          : "text-gray-600"
                      }`}
                    >
                      <Boxes className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        pathname === pageNameToRoute["Item Type"]
                          ? "text-gray-900 font-semibold"
                          : "text-gray-600"
                      }`}
                    >
                      Item Type
                    </span>
                  </button>
                )}
                {canViewItems && (
                  <button
                    onClick={() => {
                      router.push(pageNameToRoute["Items"]);
                      if (toggleDrawer) toggleDrawer(false)();
                    }}
                    className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border ${
                      pathname === pageNameToRoute["Items"]
                        ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                        : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                    }`}
                  >
                    <span
                      className={`mr-3 ${
                        pathname === pageNameToRoute["Items"]
                          ? "text-yellow-600"
                          : "text-gray-600"
                      }`}
                    >
                      <ShoppingBag className="w-5 h-5" />
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        pathname === pageNameToRoute["Items"]
                          ? "text-gray-900 font-semibold"
                          : "text-gray-600"
                      }`}
                    >
                      Items
                    </span>
                  </button>
                )}

                {!(
                  canViewUserManagement ||
                  canViewBranch ||
                  canViewLocation ||
                  canViewContractor ||
                  canViewItems ||
                  canViewItemType
                ) && (
                  <div className="pl-4 text-gray-500 text-sm">
                    No access rights
                  </div>
                )}
              </div>
            </div>
          </li>

          {/* Transactions Dropdown */}
          <li>
            <button
              onClick={() => handleDropdownToggle("transaction")}
              className="w-full flex items-center rounded-xl p-3 mb-2 text-gray-600 hover:bg-gray-100/10 transition-all duration-300"
            >
              <span className="mr-3">
                <Receipt className="w-5 h-5" />
              </span>
              <span className="text-sm font-medium flex-1 text-left">
                Transactions
              </span>
              {openMenus.transaction ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ${
                openMenus.transaction ? "opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="ml-4 flex flex-col gap-1">
                {filteredTransactionMenuItems.length > 0 ? (
                  filteredTransactionMenuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        router.push(item.route);
                        if (toggleDrawer) toggleDrawer(false)();
                      }}
                      className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border ${
                        pathname === item.route
                          ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                          : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                      }`}
                    >
                      <span
                        className={`mr-3 ${
                          pathname === item.route
                            ? "text-yellow-600"
                            : "text-gray-600"
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          pathname === item.route
                            ? "text-gray-900 font-semibold"
                            : "text-gray-600"
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="pl-4 text-gray-500 text-sm">
                    No access rights
                  </div>
                )}
              </div>
            </div>
          </li>

          {/* Reports Dropdown */}
          <li>
            <button
              onClick={() => handleDropdownToggle("reports")}
              className="w-full flex items-center rounded-xl p-3 mb-2 text-gray-600 hover:bg-gray-100/10 transition-all duration-300"
            >
              <span className="mr-3">
                <BarChart3 className="w-5 h-5" />
              </span>
              <span className="text-sm font-medium flex-1 text-left">
                Reports
              </span>
              {openMenus.reports ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
              <div
              className={`overflow-hidden transition-all duration-300 ${
                openMenus.reports ? "max-h-[700px] opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="ml-4 flex flex-col gap-1">
                {filteredReportsMenuItems.length > 0 ? (
                  filteredReportsMenuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        router.push(item.route);
                        if (toggleDrawer) toggleDrawer(false)();
                      }}
                      className={`w-full flex items-center rounded-xl p-3 mb-2 transition-all duration-300 border ${
                        pathname === item.route
                          ? "bg-yellow-400/20 border-yellow-400/30 text-gray-900 shadow-lg shadow-yellow-400/20"
                          : "bg-transparent border-transparent text-gray-600 hover:bg-yellow-400/10 hover:translate-x-1 hover:shadow-lg hover:shadow-yellow-400/20"
                      }`}
                    >
                      <span
                        className={`mr-3 ${
                          pathname === item.route
                            ? "text-yellow-600"
                            : "text-gray-600"
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          pathname === item.route
                            ? "text-gray-900 font-semibold"
                            : "text-gray-600"
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="pl-4 text-gray-500 text-sm">
                    No access rights
                  </div>
                )}
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
