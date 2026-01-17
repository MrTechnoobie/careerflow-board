import { render, screen } from '@testing-library/react';
import { DragDropContext } from '@hello-pangea/dnd';
import Column from '../../components/Column';
import { mockJobs } from '../utils';

const renderColumn = (jobs = mockJobs) => {
  return render(
    <DragDropContext onDragEnd={() => {}}>
      <Column title="Saved" color="#8b5cf6" jobs={jobs} />
    </DragDropContext>
  );
};

describe('Column', () => {
  it('renders column title and job count', () => {
    renderColumn();
    
    expect(screen.getByText('Saved')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders all jobs in the column', () => {
    renderColumn();
    
    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
  });

  it('shows empty state when no jobs', () => {
    renderColumn([]);
    
    expect(screen.getByText('Drop jobs here')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('applies correct color styling', () => {
    renderColumn();
    
    const colorIndicator = document.querySelector('[style*="#8b5cf6"]');
    expect(colorIndicator).toBeInTheDocument();
  });
});