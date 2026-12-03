import { useState } from 'react';
import {
  BellRing,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  Database,
  GraduationCap,
  Languages,
  LayoutDashboard,
  MessageSquareText,
  Settings,
} from 'lucide-react';
import { useStudyStore } from './store/useStudyStore.ts';
import { getDeadlineInfo } from './utils/dateUtils.ts';
import { OverviewDashboard, type ActiveTab } from './components/OverviewDashboard.tsx';
import { NotesDashboard } from './components/NotesDashboard.tsx';
import { DoubtChatbot } from './components/DoubtChatbot.tsx';
import { PlannerDashboard } from './components/PlannerDashboard.tsx';
import { TestDashboard } from './components/TestDashboard.tsx';
import { SprintDashboard } from './components/SprintDashboard.tsx';
import { SettingsModal } from './components/SettingsModal.tsx';

export function App() {
  const {
    db,
    backendSynced,
    addFolder,
    deleteFolder,
    saveNote,
    deleteNote,
    appendMessages,
    clearChat,
    addTasks,
    updateTask,
    deleteTask,
    saveTestAttempt,
    markTestRemediationScheduled,
    addSprint,
    updateSprint,
    deleteSprint,
    updateSettings,
    resetDemoData,
  } = useStudyStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [showSettings, setShowSettings] = useState(false);
  const [doubtScopeFolder, setDoubtScopeFolder] = useState<string>('all');
  const [doubtPromptSeed, setDoubtPromptSeed] = useState<string>('');

  const urgentTasks = db.tasks.filter((t) => !t.completed && getDeadlineInfo(t.lastDate, t.completed).urgent);
  const overdueTasks = urgentTasks.filter((t) => getDeadlineInfo(t.lastDate, t.completed).daysLeft <= 0);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number; urgent?: boolean }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'notes', label: 'Notes & Folders', icon: <BookOpen size={18} />, badge: db.notes.length },
    { id: 'chatbot', label: 'Doubt Chatbot', icon: <MessageSquareText size={18} /> },
    {
      id: 'planner',
      label: 'Schedule & Timers',
      icon: <CalendarClock size={18} />,
      badge: urgentTasks.length > 0 ? urgentTasks.length : undefined,
      urgent: urgentTasks.length > 0,
    },
    { id: 'tests', label: 'Mock Test Center', icon: <ClipboardCheck size={18} />, badge: db.testAttempts.length || undefined },
    { id: 'sprints', label: 'Language & Skills', icon: <Languages size={18} />, badge: db.sprints.length || undefined },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={20} />
          </div>
          <div>
            <div className="brand-title">ScholarLoop</div>
            <div className="brand-sub">Closed-Loop AI Study OS</div>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="nav-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className={`nav-badge ${item.urgent ? 'urgent' : ''}`}>{item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sync-pill">
            <Database size={14} />
            <span>{backendSynced ? 'Disk + Browser Synced' : 'Browser Storage Active'}</span>
          </div>
          <button className="nav-item" onClick={() => setShowSettings(true)}>
            <span className="nav-left">
              <Settings size={17} />
              <span>Settings & AI Key</span>
            </span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {navItems.find((n) => n.id === activeTab)?.label}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {urgentTasks.length > 0 ? (
              <div
                className={`reminder-strip ${overdueTasks.length > 0 ? 'danger' : ''}`}
                onClick={() => setActiveTab('planner')}
              >
                <BellRing size={15} />
                <span>
                  Reminder: {urgentTasks.length} study task{urgentTasks.length > 1 ? 's' : ''} near Last Date (
                  {urgentTasks[0].title})
                </span>
              </div>
            ) : (
              <span className="badge success">All deadlines on track</span>
            )}
          </div>
        </header>

        <main className="page-content">
          {activeTab === 'overview' && <OverviewDashboard db={db} onNavigate={setActiveTab} />}

          {activeTab === 'notes' && (
            <NotesDashboard
              folders={db.folders}
              notes={db.notes}
              onAddFolder={addFolder}
              onDeleteFolder={deleteFolder}
              onSaveNote={saveNote}
              onDeleteNote={deleteNote}
              onAskDoubtFromFolder={(folderId, seed) => {
                setDoubtScopeFolder(folderId);
                if (seed) setDoubtPromptSeed(seed);
                setActiveTab('chatbot');
              }}
            />
          )}

          {activeTab === 'chatbot' && (
            <DoubtChatbot
              folders={db.folders}
              notes={db.notes}
              messages={db.chatMessages}
              settings={db.settings}
              initialScopeFolderId={doubtScopeFolder}
              initialPrompt={doubtPromptSeed}
              onAppendMessages={appendMessages}
              onClearChat={clearChat}
            />
          )}

          {activeTab === 'planner' && (
            <PlannerDashboard
              tasks={db.tasks}
              folders={db.folders}
              settings={db.settings}
              onAddTask={(task) => addTasks([task])}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
            />
          )}

          {activeTab === 'tests' && (
            <TestDashboard
              folders={db.folders}
              notes={db.notes}
              attempts={db.testAttempts}
              onSaveAttempt={saveTestAttempt}
              onScheduleRemediation={(attemptId, tasks) => {
                addTasks(tasks);
                markTestRemediationScheduled(attemptId);
              }}
              onJumpToPlanner={() => setActiveTab('planner')}
            />
          )}

          {activeTab === 'sprints' && (
            <SprintDashboard
              sprints={db.sprints}
              soundEnabled={db.settings.soundEnabled}
              onAddSprint={addSprint}
              onUpdateSprint={updateSprint}
              onDeleteSprint={deleteSprint}
            />
          )}
        </main>
      </div>

      {showSettings && (
        <SettingsModal
          settings={db.settings}
          db={db}
          onSaveSettings={updateSettings}
          onResetDemo={resetDemoData}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default App;
