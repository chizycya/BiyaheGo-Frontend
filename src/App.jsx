
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { BusFront, CalendarCheck, LayoutDashboard, LogOut, Menu, Route as RouteIcon, ShieldCheck, TicketCheck, UserRound, X } from "lucide-react";
import { useState } from "react";

import Dashboard from "./pages/Dashboard.jsx";
import RoutesPage from "./pages/RoutesPage.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import TicketsPage from "./pages/TicketsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/routes", label: "Routes", icon: RouteIcon },
  { to: "/book", label: "Book", icon: CalendarCheck },
  { to: "/tickets", label: "Tickets", icon: TicketCheck }
];

function getSavedAuth() {
  try {
    const saved = sessionStorage.getItem("biyahego-auth");

    if (!saved) return null;

    const auth = JSON.parse(saved);

    if (!auth?.access_token || !auth?.user?.user_id) {
      return null;
    }

    return auth;
  } catch {
    return null;
  }
}

function App() {
  const [open, setOpen] = useState(false);
  const [auth, setAuth] = useState(getSavedAuth);

  const user = auth?.user;

  const login = (data) => {
    if (!data?.access_token || !data?.user?.user_id) {
      throw new Error("Invalid authentication response.");
    }

    const authData = {
      access_token: data.access_token,
      user: data.user
    };

    sessionStorage.removeItem("biyahego-user");

    sessionStorage.setItem(
      "biyahego-auth",
      JSON.stringify(authData)
    );

    setAuth(authData);
  };

  const logout = () => {
    sessionStorage.removeItem("biyahego-auth");
    sessionStorage.removeItem("biyahego-user");

    setAuth(null);
    setOpen(false);
  };

  if (!auth || !user) {
    return (
      <Routes>
        <Route
          path="/login"
          element={<LoginPage onLogin={login} />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <aside
        className={`sidebar ${open ? "is-open" : ""}`}
        aria-label="Primary navigation"
      >
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <BusFront size={26} />
          </span>

          <div>
            <strong>BIYAHEGO</strong>
            <span>Transport Hub</span>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setOpen(false)}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="side-note">
          <ShieldCheck size={18} aria-hidden="true" />

          <span>
            Convenient route information and seat booking
            for Butuan City commuters.
          </span>
        </div>

        <button
          className="sidebar-logout"
          type="button"
          onClick={logout}
        >
          <LogOut size={18} aria-hidden="true" />
          Sign out
        </button>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button
            className="icon-button mobile-only"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div>
            <p className="eyebrow">Transportation Sector</p>

            <h1>
              Smart route booking for Butuan City commuters
            </h1>
          </div>

          <div
            className="user-status"
            aria-label={`Signed in as ${user.full_name}`}
          >
            <span className="user-avatar" aria-hidden="true">
              <UserRound size={17} />
            </span>

            <span>
              <strong>{user.full_name}</strong>

              <small>
                {user.role === "admin"
                  ? "Administrator account"
                  : "Passenger account"}
              </small>
            </span>
          </div>
        </header>

        <main className="content">
          <Routes>
           <Route path="/" element={
    <Dashboard
      user={user}
      token={auth.access_token}
    />
  }
/>

            <Route path="/routes" element={<RoutesPage />} />

            <Route
          path="/book"
            element={
            <BookingPage
            user={user}
      token={auth.access_token}
    />
  }
/>

           <Route path="/tickets" element={
    <TicketsPage
      user={user}
      token={auth.access_token}
    />
  }
/>

            <Route
              path="/login"
              element={<Navigate to="/" replace />}
            />

            <Route
              path="/register"
              element={<Navigate to="/" replace />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
