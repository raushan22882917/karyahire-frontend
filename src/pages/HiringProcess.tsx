import React from "react";
import { CreateJobStage } from "@/components/hiring/CreateJobStage";

const HiringProcess = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="w-full max-w-2xl p-8">
        <CreateJobStage />
      </div>
    </div>
  );
};

export default HiringProcess;