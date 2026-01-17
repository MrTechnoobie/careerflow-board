import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Result, Button, Typography, Space } from 'antd';
import { BugOutlined, ReloadOutlined, HomeOutlined } from '@ant-design/icons';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '48px',
            maxWidth: '600px',
            width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <Result
              icon={<BugOutlined style={{ color: '#ff4d4f' }} />}
              title={<Typography.Title level={3}>Oops! Something went wrong</Typography.Title>}
              subTitle={
                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                  <Typography.Text type="secondary">
                    We encountered an unexpected error. Don't worry, your data is safe.
                  </Typography.Text>
                  {this.state.error && (
                    <Typography.Text code style={{ fontSize: '12px', display: 'block', marginTop: '12px' }}>
                      {this.state.error.message}
                    </Typography.Text>
                  )}
                </Space>
              }
              extra={[
                <Button
                  key="reload"
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={this.handleReload}
                  size="large"
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    borderRadius: '8px',
                    height: '44px',
                    paddingLeft: '24px',
                    paddingRight: '24px'
                  }}
                >
                  Reload Page
                </Button>,
                <Button
                  key="reset"
                  icon={<HomeOutlined />}
                  onClick={this.handleReset}
                  size="large"
                  style={{
                    borderRadius: '8px',
                    height: '44px',
                    paddingLeft: '24px',
                    paddingRight: '24px'
                  }}
                >
                  Try Again
                </Button>
              ]}
            />
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;