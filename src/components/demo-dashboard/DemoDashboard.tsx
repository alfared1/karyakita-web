"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import "./demo-dashboard.css";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { DemoProvider, useDemo, useDemoActions } from "./store";
import { MobileControls, TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { InputDataModal } from "./InputDataModal";
import { FilterBar } from "./FilterBar";
import { DrillDrawer } from "./DrillDrawer";
import { AccessMatrixModal, RoleBanner } from "./RoleAccess";
import { ModuleRingkasan } from "./ModuleRingkasan";
import { ModuleKeuangan } from "./ModuleKeuangan";
import { ModuleProgram } from "./ModuleProgram";
import { ModuleUnit } from "./ModuleUnit";
import { ModuleLaporan } from "./ModuleLaporan";

const AUTO_LIVE_MS = 5000;

function ActiveModule() {
  const { state } = useDemo();
  switch (state.module) {
    case "keuangan":
      return <ModuleKeuangan />;
    case "program":
      return <ModuleProgram />;
    case "unit":
      return <ModuleUnit />;
    case "laporan":
      return <ModuleLaporan />;
    default:
      return <ModuleRingkasan />;
  }
}

function Shell() {
  const { state, dispatch } = useDemo();
  const { liveTick } = useDemoActions();
  const headerRef = useRef<HTMLElement>(null);
  const [topOffset, setTopOffset] = useState(64);

  // Auto-Live: 1 data baru tiap 5 detik. Ref menjaga interval tetap memakai konteks terbaru.
  const tickRef = useRef(liveTick);
  useEffect(() => {
    tickRef.current = liveTick;
  }, [liveTick]);
  useEffect(() => {
    if (!state.autoLive) return;
    const id = window.setInterval(() => tickRef.current(), AUTO_LIVE_MS);
    return () => window.clearInterval(id);
  }, [state.autoLive]);

  // Tinggi top bar berubah antar-breakpoint; sidebar menempel tepat di bawahnya.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTopOffset(Math.round(el.getBoundingClientRect().height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.module]);

  // Esc berlapis: modal & menu samping menangani dirinya sendiri; lalu drawer rincian; lalu cross-filter.
  const escRef = useRef({ inputOpen: false, drawerOpen: false, accessOpen: false, drill: 0, cross: false });
  useEffect(() => {
    escRef.current = {
      inputOpen: state.inputOpen,
      drawerOpen: state.drawerOpen,
      accessOpen: state.accessOpen,
      drill: state.drill.length,
      cross: state.filters.cross !== null,
    };
  }, [state.inputOpen, state.drawerOpen, state.accessOpen, state.drill.length, state.filters.cross]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Menu peran & modal yang menangani Esc sendiri menandai event-nya.
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const s = escRef.current;
      if (s.inputOpen || s.drawerOpen || s.accessOpen) return;
      if (s.drill > 0) dispatch({ type: "drillClose" });
      else if (s.cross) dispatch({ type: "cross", cross: null });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch]);

  return (
    <div
      className="dd-shell min-h-dvh w-full bg-[#F8FAF9] text-[#1D1D1F]"
      style={{ "--dd-top": `${topOffset}px` } as React.CSSProperties}
      data-demo-ctx={state.ctx}
      data-demo-role={state.role}
    >
      <TopBar headerRef={headerRef} />
      <div className="flex">
        <Sidebar />
        <main className="dd-main min-w-0 flex-1">
          <FilterBar />
          <div className="mx-auto max-w-[1440px] space-y-4 px-4 py-5 sm:px-6 lg:px-8 lg:py-7 print:p-0">
            <MobileControls />
            <RoleBanner />
            <div key={`${state.module}-${state.ctx}`} className="animate-page-enter">
              <ActiveModule />
            </div>
          </div>
        </main>
      </div>
      <DrillDrawer />
      <InputDataModal />
      <AccessMatrixModal />
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="min-h-dvh w-full bg-[#F8FAF9]" aria-busy="true" aria-label="Memuat dashboard">
      <div className="flex h-14 items-center gap-2.5 border-b border-[rgba(15,76,58,0.08)] px-5">
        <BrandLogo variant="icon" size={32} roundedClass="rounded-[10px]" />
        <span className="font-display text-[14.5px] font-bold tracking-tight text-[#1D1D1F]">Dashboard Monitoring</span>
      </div>
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-6 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    </div>
  );
}

const noopSubscribe = () => () => {};

/**
 * Data contoh dibangkitkan dari jam browser, jadi dashboard baru dirender setelah
 * hidrasi agar tidak ada selisih tampilan server vs klien.
 */
export function DemoDashboard() {
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!hydrated) return <ShellSkeleton />;
  return (
    <DemoProvider>
      <Shell />
    </DemoProvider>
  );
}
