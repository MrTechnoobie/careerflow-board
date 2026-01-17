import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { Row, Button, Spin, Alert, message, Typography, Space } from "antd";
import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import Column from "./Column";
import AddJobModal from "./AddJobModal";
import { useJobs } from "../hooks/useJobs";
import { useState, useRef } from "react";
import { moveJob } from "../api/jobsApi";
import { Job } from "../types/Job";
import { COLUMNS } from "../constants";

const BASE = 1000000;

const calculateOrder = (above: number | undefined, below: number | undefined): number => {
  if (above === undefined && below === undefined) {
    return Date.now();
  }
  if (above === undefined) {
    return below! + BASE;
  }
  if (below === undefined) {
    return Math.max(above! - BASE, 1);
  }
  const mid = (above + below) / 2;
  if (Math.abs(above - mid) < 0.000001) {
    return above + BASE;
  }
  return mid;
};

export default function Board() {
  const { jobs, loading, error, refetch } = useJobs();
  const [open, setOpen] = useState(false);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Map<string, Job>>(new Map());
  const [refreshing, setRefreshing] = useState(false);
  const [movingJobs, setMovingJobs] = useState<Set<string>>(new Set());
  const pendingOperations = useRef(new Set<string>());

  const displayJobs = jobs.map(job => optimisticUpdates.get(job.id) || job);

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const { draggableId, destination, source } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    if (pendingOperations.current.has(draggableId)) {
      message.warning("Please wait for the previous operation to complete");
      return;
    }

    const newStatus = destination.droppableId;
    const jobsInDestColumn = displayJobs
      .filter(j => j.status === newStatus && j.id !== draggableId)
      .sort((a, b) => b.order - a.order);
    
    const above = destination.index > 0 ? jobsInDestColumn[destination.index - 1]?.order : undefined;
    const below = jobsInDestColumn[destination.index]?.order;
    const newOrder = calculateOrder(above, below);

    const originalJob = jobs.find(j => j.id === draggableId);
    if (!originalJob) return;
    const optimisticJob = { ...originalJob, status: newStatus as any, order: newOrder };
    
    setOptimisticUpdates(prev => new Map(prev).set(draggableId, optimisticJob));
    setMovingJobs(prev => new Set(prev).add(draggableId));
    pendingOperations.current.add(draggableId);

    let retries = 0;
    const maxRetries = 2;
    
    const attemptMove = async (): Promise<void> => {
      try {
        await moveJob(draggableId, newStatus, newOrder);
        await refetch();
        setOptimisticUpdates(prev => {
          const next = new Map(prev);
          next.delete(draggableId);
          return next;
        });
        setMovingJobs(prev => {
          const next = new Set(prev);
          next.delete(draggableId);
          return next;
        });
      } catch (err: any) {
        if (retries < maxRetries && err.code !== 'ERR_BAD_REQUEST') {
          retries++;
          await new Promise(resolve => setTimeout(resolve, 1000 * retries));
          return attemptMove();
        }
        setOptimisticUpdates(prev => {
          const next = new Map(prev);
          next.delete(draggableId);
          return next;
        });
        setMovingJobs(prev => {
          const next = new Set(prev);
          next.delete(draggableId);
          return next;
        });
        message.error(err.response?.data?.error || "Failed to move job");
      } finally {
        pendingOperations.current.delete(draggableId);
      }
    };

    await attemptMove();
  };

  const handleJobAdded = async () => {
    setOpen(false);
    message.success("Job added successfully!");
    await refetch();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
    message.success("Board refreshed!");
  };

  if (loading && jobs.length === 0) {
    return (
      <div style={{ 
        textAlign: "center", 
        padding: "100px 20px",
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
      }}>
        <Spin size="large" />
        <Typography.Text style={{ display: "block", marginTop: 16, color: "#666" }}>
          Loading your jobs...
        </Typography.Text>
      </div>
    );
  }

  return (
    <div style={{ width: "100%" }}>
      {error && (
        <Alert 
          title="Error" 
          description={error}
          type="error" 
          closable 
          showIcon
          style={{ 
            marginBottom: 24,
            borderRadius: "8px"
          }} 
        />
      )}
      
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        marginBottom: 24,
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <Space size="middle">
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setOpen(true)}
            size="large"
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              border: "none",
              borderRadius: "8px",
              height: "44px",
              paddingLeft: "24px",
              paddingRight: "24px",
              fontWeight: 600,
              boxShadow: "0 4px 12px rgba(102, 126, 234, 0.4)"
            }}
          >
            Add New Job
          </Button>
          
          <Button 
            icon={<ReloadOutlined spin={refreshing} />}
            onClick={handleRefresh}
            size="large"
            style={{
              borderRadius: "8px",
              height: "44px"
            }}
          >
            Refresh
          </Button>
        </Space>

        <Typography.Text style={{ color: "#666", fontSize: "14px" }}>
          Total Jobs: <strong>{jobs.length}</strong>
        </Typography.Text>
      </div>
      
      <AddJobModal 
        open={open} 
        onClose={() => setOpen(false)} 
        onSuccess={handleJobAdded} 
      />

      <DragDropContext onDragEnd={onDragEnd}>
        <Row 
          gutter={[16, 16]}
        >
          {COLUMNS.map(col => (
            <Column
              key={col.key}
              title={col.key}
              color={col.color}
              jobs={displayJobs.filter(j => j.status === col.key).sort((a, b) => b.order - a.order)}
              movingJobs={movingJobs}
            />
          ))}
        </Row>
      </DragDropContext>
    </div>
  );
}
