import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { socketService } from '../../services/socket.service';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Connect to notification socket when dashboard loads
    const notificationSocket = socketService.connectNotification();
    
    notificationSocket.on('notification:new', (notification) => {
      console.log('New notification:', notification);
      // Handle notification (show toast, update state, etc.)
    });

    return () => {
      // Cleanup on unmount
      socketService.disconnectAll();
    };
  }, []);

  const handleLogout = () => {
    logout();
    socketService.disconnectAll();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>
      <main className="dashboard-content">
        <div className="dashboard-card">
          <h2>Workspaces</h2>
          <p>Your workspaces will appear here</p>
        </div>
        <div className="dashboard-card">
          <h2>Recent Tasks</h2>
          <p>Your recent tasks will appear here</p>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

