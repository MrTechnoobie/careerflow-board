import { Modal, Form, Input, Select, message, Space, Typography } from "antd";
import { createJob } from "../api/jobsApi";
import { useState } from "react";

interface AddJobModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddJobModal({ open, onClose, onSuccess }: AddJobModalProps) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      
      if (values.tags && typeof values.tags === 'string') {
        const tags = values.tags
          .split(',')
          .map((t: string) => t.trim())
          .filter((t: string) => t.length > 0 && /^[a-zA-Z0-9\s-]+$/.test(t) && t.length <= 50);
        values.tags = tags.length > 0 ? tags : undefined;
      }
      
      await createJob(values);
      form.resetFields();
      onSuccess();
    } catch (err: any) {
      if (err.response?.data) {
        const errorData = err.response.data;
        message.error(errorData.details || errorData.error || "Failed to add job");
      } else if (err.errorFields) {
        message.error("Please fill in all required fields");
      } else {
        message.error("Failed to add job");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      open={open} 
      onCancel={onClose} 
      onOk={submit} 
      title={
        <Space>
          <span style={{ fontSize: "18px", fontWeight: 600 }}>Add New Job</span>
        </Space>
      }
      confirmLoading={loading}
      okText="Add Job"
      cancelText="Cancel"
      width={600}
      style={{ top: 20 }}
      okButtonProps={{
        style: {
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          border: "none",
          borderRadius: "6px",
          height: "38px"
        }
      }}
    >
      <Form 
        form={form} 
        layout="vertical"
        style={{ marginTop: 24 }}
      >
        <Form.Item 
          name="title" 
          label={<Typography.Text strong>Job Title</Typography.Text>}
          rules={[{ required: true, message: "Please enter job title" }]}
        >
          <Input 
            placeholder="e.g. Senior Software Engineer" 
            size="large"
            style={{ borderRadius: "6px" }}
          />
        </Form.Item>
        
        <Form.Item 
          name="company" 
          label={<Typography.Text strong>Company Name</Typography.Text>}
          rules={[{ required: true, message: "Please enter company name" }]}
        >
          <Input 
            placeholder="e.g. Google" 
            size="large"
            style={{ borderRadius: "6px" }}
          />
        </Form.Item>
        
        <Form.Item 
          name="url" 
          label={<Typography.Text strong>Job URL</Typography.Text>}
          rules={[{ type: "url", message: "Please enter a valid URL" }]}
        >
          <Input 
            placeholder="https://..." 
            size="large"
            style={{ borderRadius: "6px" }}
          />
        </Form.Item>
        
        <Form.Item 
          name="description" 
          label={<Typography.Text strong>Description</Typography.Text>}
        >
          <Input.TextArea 
            rows={3} 
            placeholder="Job description..." 
            style={{ borderRadius: "6px" }}
          />
        </Form.Item>
        
        <Form.Item 
          name="status" 
          label={<Typography.Text strong>Status</Typography.Text>}
          rules={[{ required: true, message: "Please select status" }]}
        >
          <Select
            size="large"
            placeholder="Select status"
            style={{ borderRadius: "6px" }}
            options={[
              { value: "Saved", label: "📌 Saved" },
              { value: "Applied", label: "📤 Applied" },
              { value: "Interviewing", label: "💼 Interviewing" },
              { value: "Offer", label: "🎉 Offer" },
              { value: "Rejected", label: "❌ Rejected" },
            ]}
          />
        </Form.Item>
        
        <Form.Item 
          name="tags" 
          label={<Typography.Text strong>Tags</Typography.Text>}
        >
          <Input 
            placeholder="e.g. Remote, Full-time, React (comma separated)" 
            size="large"
            style={{ borderRadius: "6px" }}
          />
        </Form.Item>
        
        <Form.Item 
          name="location" 
          label={<Typography.Text strong>Location</Typography.Text>}
        >
          <Input 
            placeholder="e.g. San Francisco, CA" 
            size="large"
            style={{ borderRadius: "6px" }}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
