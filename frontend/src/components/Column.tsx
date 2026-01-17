import { Col, Card, Badge, Typography } from "antd";
import { Droppable } from "@hello-pangea/dnd";
import JobCard from "./JobCard";
import { Job } from "../types/Job";

interface ColumnProps {
  title: string;
  color: string;
  jobs: Job[];
  movingJobs: Set<string>;
}

export default function Column({ title, color, jobs, movingJobs }: ColumnProps) {
  return (
    <Col 
      xs={24} 
      sm={12} 
      md={8} 
      lg={6} 
      xl={4}
    >
      <Card 
        title={
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: color
            }} />
            <Typography.Text strong style={{ fontSize: "15px" }}>
              {title}
            </Typography.Text>
            <Badge 
              count={jobs.length} 
              style={{ 
                background: color,
                marginLeft: "auto"
              }} 
            />
          </div>
        }
        size="small"
        style={{ 
          height: "100%",
          minHeight: "500px",
          borderRadius: "12px",
          border: "1px solid #e8e8e8",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
        }}
        styles={{
          header: {
            background: "#fafafa",
            borderBottom: "2px solid " + color,
            borderRadius: "12px 12px 0 0",
            padding: "12px 16px"
          },
          body: { 
            padding: "12px",
            maxHeight: "calc(100vh - 280px)",
            overflowY: "auto",
            background: "#fafafa"
          }
        }}
      >
        <Droppable droppableId={title}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              style={{ 
                minHeight: 200,
                background: snapshot.isDraggingOver ? "#e6f7ff" : "transparent",
                borderRadius: "8px",
                padding: "4px",
                transition: "all 0.3s ease",
                border: snapshot.isDraggingOver ? "2px dashed " + color : "2px dashed transparent"
              }}
            >
              {jobs.length === 0 ? (
                <div style={{
                  textAlign: "center",
                  padding: "40px 20px",
                  color: "#999",
                  fontSize: "14px"
                }}>
                  Drop jobs here
                </div>
              ) : (
                jobs.map((job, i) => (
                  <JobCard key={job.id} job={job} index={i} isMoving={movingJobs.has(job.id)} />
                ))
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </Card>
    </Col>
  );
}
