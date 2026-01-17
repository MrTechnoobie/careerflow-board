import { Layout, Typography, Space } from "antd";
import { ThunderboltOutlined } from "@ant-design/icons";
import Board from "./components/Board";
import ErrorBoundary from "./components/ErrorBoundary";

const { Header, Content } = Layout;

export default function App() {
  return (
    <ErrorBoundary>
      <Layout style={{ minHeight: "100vh", background: "#f5f7fa" }}>
        <Header style={{ 
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          height: "64px"
        }}>
          <Space size="middle">
            <ThunderboltOutlined style={{ fontSize: "24px", color: "#ffd700" }} />
            <Typography.Title 
              style={{ 
                color: "white", 
                margin: 0,
                fontSize: "clamp(18px, 4vw, 24px)",
                fontWeight: 600,
                letterSpacing: "-0.5px"
              }} 
              level={3}
            >
              Job Tracker
            </Typography.Title>
          </Space>
        </Header>
        <Content style={{ 
          padding: "24px",
          maxWidth: "1600px",
          margin: "0 auto",
          width: "100%"
        }}>
          <Board />
        </Content>
      </Layout>
    </ErrorBoundary>
  );
}
