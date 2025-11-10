import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { socketService } from '../../services/socket.service';
import './Workspace.css';

const Workspace = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    if (!workspaceId) return;

    // Connect to workspace and task sockets
    const workspaceSocket = socketService.connectWorkspace();
    const taskSocket = socketService.connectTask();

    // Join workspace room
    workspaceSocket.emit('workspace:join', { workspaceId });

    // Listen for workspace events
    workspaceSocket.on('workspace:updated', (data) => {
      console.log('Workspace updated:', data);
    });

    workspaceSocket.on('workspace:member:joined', (data) => {
      console.log('Member joined:', data);
    });

    // Join task room and listen for task events
    taskSocket.on('task:created', (data) => {
      console.log('Task created:', data);
      setTasks((prev) => [...prev, data.task]);
    });

    taskSocket.on('task:updated', (data) => {
      console.log('Task updated:', data);
      setTasks((prev) =>
        prev.map((task) =>
          task.id === data.taskId ? { ...task, ...data.updates } : task
        )
      );
    });

    taskSocket.on('task:deleted', (data) => {
      console.log('Task deleted:', data);
      setTasks((prev) => prev.filter((task) => task.id !== data.taskId));
    });

    return () => {
      workspaceSocket.emit('workspace:leave', { workspaceId });
      workspaceSocket.disconnect();
      taskSocket.disconnect();
    };
  }, [workspaceId]);

  return (
    <div className="workspace">
      <header className="workspace-header">
        <h1>Workspace {workspaceId}</h1>
      </header>
      <main className="workspace-content">
        <div className="tasks-section">
          <h2>Tasks</h2>
          <div className="tasks-list">
            {tasks.length === 0 ? (
              <p>No tasks yet. Create one to get started!</p>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="task-card">
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Workspace;

