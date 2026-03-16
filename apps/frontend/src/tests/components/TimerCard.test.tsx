import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import TimerCard from '@components/timer/TimerCard';
import { Timer } from '@types/timer.types';

const mockTimer: Timer = {
  _id: '123',
  name: 'Test Timer',
  shopDomain: 'test.myshopify.com',
  type: 'fixed',
  status: 'active',
  targeting: {
    scope: 'all',
    resourceIds: [],
  },
  settings: {
    endDate: new Date(Date.now() + 86400000),
  },
  appearance: {
    position: 'top',
    backgroundColor: '#000',
    textColor: '#fff',
    fontSize: 'medium',
    text: {
      prefix: 'Sale ends in',
      suffix: '!',
      expiredMessage: 'Sale ended',
    },
    urgencyThreshold: 24,
    urgencyColor: '#f00',
    showDays: true,
    showHours: true,
    showMinutes: true,
    showSeconds: true,
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>{children}</BrowserRouter>
  </QueryClientProvider>
);

describe('TimerCard', () => {
  const mockOnToggle = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnDuplicate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders timer card with correct information', () => {
    render(
      <TestWrapper>
        <TimerCard
          timer={mockTimer}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onDuplicate={mockOnDuplicate}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Test Timer')).toBeInTheDocument();
    expect(screen.getByText('Fixed')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('displays timer status badge with correct color', () => {
    render(
      <TestWrapper>
        <TimerCard
          timer={mockTimer}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onDuplicate={mockOnDuplicate}
        />
      </TestWrapper>
    );

    const statusBadge = screen.getByText('Active');
    expect(statusBadge).toHaveClass('Polaris-Badge--statusSuccess');
  });

  it('calls onToggle when pause/resume button is clicked', () => {
    render(
      <TestWrapper>
        <TimerCard
          timer={mockTimer}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onDuplicate={mockOnDuplicate}
        />
      </TestWrapper>
    );

    const pauseButton = screen.getByRole('button', { name: /pause/i });
    fireEvent.click(pauseButton);

    expect(mockOnToggle).toHaveBeenCalledWith('123');
  });

  it('shows paused timer with resume button', () => {
    const pausedTimer = { ...mockTimer, status: 'paused' };

    render(
      <TestWrapper>
        <TimerCard
          timer={pausedTimer}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onDuplicate={mockOnDuplicate}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Paused')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /resume/i })).toBeInTheDocument();
  });

  it('shows evergreen timer type correctly', () => {
    const evergreenTimer = { ...mockTimer, type: 'evergreen' };

    render(
      <TestWrapper>
        <TimerCard
          timer={evergreenTimer}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onDuplicate={mockOnDuplicate}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Evergreen')).toBeInTheDocument();
  });

  it('displays targeting information', () => {
    const targetedTimer = {
      ...mockTimer,
      targeting: {
        scope: 'products',
        resourceIds: ['prod1', 'prod2'],
      },
    };

    render(
      <TestWrapper>
        <TimerCard
          timer={targetedTimer}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onDuplicate={mockOnDuplicate}
        />
      </TestWrapper>
    );

    expect(screen.getByText('2 products')).toBeInTheDocument();
  });
});
