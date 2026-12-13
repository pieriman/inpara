/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { MACRO_AREAS, REGISTERED_MODULES, ROADMAP_PLACEHOLDERS } from './registry';
import {
  computeDashboardStats,
  DEFAULT_STUDENT_PROGRESS,
  loadStudentProgress,
  loadTeacherState,
  resolveModuleConfig,
  saveStudentProgress,
  saveTeacherState,
  type StudentIdentity,
  type StudentProgressState,
  type TeacherPersistedState,
} from './core/storage';
import { Header } from './core/components/Header';
import { Dashboard } from './core/components/Dashboard';
import { LessonWorkspace } from './core/components/LessonWorkspace';
import { ExportReportModal } from './core/components/ExportReportModal';
import { TeacherPanelModal } from './core/components/TeacherPanelModal';
import type { ExerciseConfig, ModuleCompletionResult } from './types/module';

export default function App() {
  const [studentProgress, setStudentProgress] = useState<StudentProgressState>(() =>
    loadStudentProgress()
  );
  const [teacherState, setTeacherState] = useState<TeacherPersistedState>(() =>
    loadTeacherState()
  );
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);

  useEffect(() => {
    saveStudentProgress(studentProgress);
  }, [studentProgress]);

  useEffect(() => {
    saveTeacherState(teacherState);
  }, [teacherState]);

  const resolvedConfigs = useMemo(() => {
    const map: Record<string, ExerciseConfig> = {};
    for (const mod of REGISTERED_MODULES) {
      map[mod.id] = resolveModuleConfig(mod, teacherState.customConfigs);
    }
    return map;
  }, [teacherState.customConfigs]);

  const stats = useMemo(
    () => computeDashboardStats(REGISTERED_MODULES, studentProgress.completions),
    [studentProgress.completions]
  );

  const activeModule = useMemo(
    () => REGISTERED_MODULES.find((m) => m.id === activeModuleId) ?? null,
    [activeModuleId]
  );

  const handleCompleteModule = (result: ModuleCompletionResult) => {
    setStudentProgress((prev) => ({
      ...prev,
      completions: {
        ...prev.completions,
        [result.moduleId]: result,
      },
    }));
  };

  const handleUpdateStudentInfo = (studentInfo: StudentIdentity) => {
    setStudentProgress((prev) => ({
      ...prev,
      studentInfo,
    }));
  };

  const handleResetStudentProgress = () => {
    setStudentProgress(structuredClone(DEFAULT_STUDENT_PROGRESS));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#333333]">
      <Header
        onGoHome={() => setActiveModuleId(null)}
        onOpenExportModal={() => setShowExportModal(true)}
        onOpenTeacherModal={() => setShowTeacherModal(true)}
        isTeacherMode={isTeacherMode}
        completedCount={stats.completedCount}
        totalModules={stats.totalModules}
      />

      <div className="flex-1 no-print">
        {activeModule ? (
          <LessonWorkspace
            module={activeModule}
            config={resolvedConfigs[activeModule.id] ?? activeModule.defaultConfig}
            isTeacherMode={isTeacherMode}
            onBackToDashboard={() => setActiveModuleId(null)}
            onComplete={handleCompleteModule}
          />
        ) : (
          <Dashboard
            macroAreas={MACRO_AREAS}
            modules={REGISTERED_MODULES}
            placeholders={ROADMAP_PLACEHOLDERS}
            resolvedConfigs={resolvedConfigs}
            completions={studentProgress.completions}
            unlockAllLevels={teacherState.unlockAllLevels}
            isTeacherMode={isTeacherMode}
            stats={stats}
            onSelectModule={(id) => setActiveModuleId(id)}
          />
        )}
      </div>

      <footer className="no-print border-t border-[#E0DAD0] bg-[#FAF7F2] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#666666]">
          <span>iNpara · IIS della Valdichiana · Indirizzo Grafica e Comunicazione</span>
          <span className="font-mono-tech">Salvataggio locale automatico</span>
        </div>
      </footer>

      {showExportModal && (
        <ExportReportModal
          studentInfo={studentProgress.studentInfo}
          onUpdateStudentInfo={handleUpdateStudentInfo}
          modules={REGISTERED_MODULES}
          resolvedConfigs={resolvedConfigs}
          completions={studentProgress.completions}
          stats={stats}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {showTeacherModal && (
        <TeacherPanelModal
          isTeacherMode={isTeacherMode}
          onSetTeacherMode={setIsTeacherMode}
          teacherState={teacherState}
          onUpdateTeacherState={setTeacherState}
          onResetStudentProgress={handleResetStudentProgress}
          modules={REGISTERED_MODULES}
          onClose={() => setShowTeacherModal(false)}
        />
      )}
    </div>
  );
}
