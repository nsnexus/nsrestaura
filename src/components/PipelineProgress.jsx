import { FiCheck, FiLoader, FiCircle } from 'react-icons/fi';
import './PipelineProgress.css';

/**
 * @param {Object} props
 * @param {Array<{id: string, label: string, active: boolean}>} props.steps - Steps to display
 * @param {string|null} props.currentStep - ID of the currently processing step
 * @param {string[]} props.completedSteps - IDs of completed steps
 */
function PipelineProgress({ steps, currentStep, completedSteps = [] }) {
  if (!steps || steps.length === 0) return null;

  const activeSteps = steps.filter(s => s.active);
  if (activeSteps.length === 0) return null;

  return (
    <div className="pipeline-progress">
      <div className="pipeline-track">
        {activeSteps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isPending = !isCompleted && !isCurrent;

          let statusClass = 'pending';
          if (isCompleted) statusClass = 'completed';
          if (isCurrent) statusClass = 'processing';

          return (
            <div key={step.id} className="pipeline-step-wrapper">
              {index > 0 && (
                <div className={`pipeline-connector ${isCompleted ? 'completed' : ''}`} />
              )}
              <div className={`pipeline-step ${statusClass}`}>
                <div className="step-icon">
                  {isCompleted && <FiCheck />}
                  {isCurrent && <FiLoader className="spin" />}
                  {isPending && <FiCircle />}
                </div>
                <div className="step-info">
                  <span className="step-label">{step.label}</span>
                  <span className="step-status">
                    {isCompleted && 'Concluída'}
                    {isCurrent && 'Processando...'}
                    {isPending && 'Aguardando'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PipelineProgress;
