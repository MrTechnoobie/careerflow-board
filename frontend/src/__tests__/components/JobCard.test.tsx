import { render, screen } from '@testing-library/react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import JobCard from '../../components/JobCard';
import { mockJob } from '../utils';

const renderJobCard = (job = mockJob) => {
  return render(
    <DragDropContext onDragEnd={() => {}}>
      <Droppable droppableId="test">
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            <JobCard job={job} index={0} />
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};

describe('JobCard', () => {
  it('renders job title and company', () => {
    renderJobCard();
    
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('Tech Corp')).toBeInTheDocument();
  });

  it('renders location when provided', () => {
    renderJobCard();
    
    expect(screen.getByText('San Francisco, CA')).toBeInTheDocument();
  });

  it('renders tags when provided', () => {
    renderJobCard();
    
    expect(screen.getByText('Remote')).toBeInTheDocument();
    expect(screen.getByText('Full-time')).toBeInTheDocument();
  });

  it('renders creation date', () => {
    const jobWithDate = { ...mockJob, createdAt: new Date('2024-01-15') };
    renderJobCard(jobWithDate);
    
    expect(screen.getByText('Jan 15')).toBeInTheDocument();
  });

  it('handles job without optional fields', () => {
    const minimalJob = {
      ...mockJob,
      url: undefined,
      description: undefined,
      tags: undefined,
      location: undefined,
    };
    
    renderJobCard(minimalJob);
    
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('Tech Corp')).toBeInTheDocument();
  });
});