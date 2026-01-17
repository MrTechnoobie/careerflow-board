import { Card, Typography, Space, Tag, Dropdown } from "antd";
import { Draggable } from "@hello-pangea/dnd";
import { EnvironmentOutlined, CalendarOutlined, DragOutlined, MoreOutlined, LinkOutlined } from "@ant-design/icons";
import { Job } from "../types/Job";

interface JobCardProps {
  job: Job;
  index: number;
  isMoving?: boolean;
}

export default function JobCard({ job, index, isMoving = false }: JobCardProps) {
  const formatDate = (date: Date | string | undefined) => {
    if (!date) return "";
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const handleMenuClick = (e: any) => {
    e.domEvent.stopPropagation();
    if (job.url && e.key === 'view') {
      window.open(job.url, '_blank', 'noopener,noreferrer');
    }
  };

  const menuItems = job.url ? [
    { key: 'view', label: 'View Job Posting', icon: <LinkOutlined /> }
  ] : [];

  return (
    <Draggable draggableId={job.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          style={{
            ...provided.draggableProps.style,
            marginBottom: "8px"
          }}
        >
          <Card 
            size="small" 
            hoverable
            style={{ 
              borderRadius: "8px",
              border: "1px solid #e8e8e8",
              background: "white",
              cursor: snapshot.isDragging ? "grabbing" : "grab",
              transform: snapshot.isDragging ? "rotate(2deg)" : "none",
              boxShadow: snapshot.isDragging 
                ? "0 8px 24px rgba(0,0,0,0.15)" 
                : "0 1px 3px rgba(0,0,0,0.08)",
              transition: snapshot.isDragging ? "none" : "all 0.2s ease",
              opacity: snapshot.isDragging ? 0.9 : isMoving ? 0.6 : 1
            }}
            bodyStyle={{ padding: "12px" }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
              <DragOutlined style={{ color: "#bbb", fontSize: "14px", marginTop: "2px" }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <Typography.Text 
                    strong 
                    style={{ 
                      fontSize: "14px",
                      display: "block",
                      marginBottom: "4px",
                      color: "#262626",
                      flex: 1
                    }}
                  >
                    {job.title}
                  </Typography.Text>
                  {menuItems.length > 0 && (
                    <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }} trigger={['click']}>
                      <MoreOutlined 
                        style={{ cursor: "pointer", color: "#8c8c8c", fontSize: "16px" }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </Dropdown>
                  )}
                </div>
                
                <Typography.Text 
                  style={{ 
                    fontSize: "13px",
                    color: "#595959",
                    display: "block",
                    marginBottom: "8px"
                  }}
                >
                  {job.company}
                </Typography.Text>

                <Space size={4} wrap style={{ marginBottom: "8px" }}>
                  {job.location && (
                    <Tag 
                      icon={<EnvironmentOutlined />} 
                      style={{ 
                        fontSize: "11px",
                        margin: 0,
                        borderRadius: "4px"
                      }}
                    >
                      {job.location}
                    </Tag>
                  )}
                  {job.tags && job.tags.slice(0, 2).map((tag, i) => (
                    <Tag 
                      key={i}
                      color="blue"
                      style={{ 
                        fontSize: "11px",
                        margin: 0,
                        borderRadius: "4px"
                      }}
                    >
                      {tag}
                    </Tag>
                  ))}
                </Space>

                {job.createdAt && (
                  <div style={{ 
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    fontSize: "11px", 
                    color: "#8c8c8c"
                  }}>
                    <CalendarOutlined />
                    {formatDate(job.createdAt)}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}
    </Draggable>
  );
}
