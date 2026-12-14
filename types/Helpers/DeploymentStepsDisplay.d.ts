export function createDeploymentStepsDisplay(options?: {}): {
    setDeployment: (deploymentInfo: any, logs?: any) => void;
    log: (message: any) => void;
    stop: () => void;
};
