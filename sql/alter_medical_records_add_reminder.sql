-- Add reminder_date column to medical_records_requests table

ALTER TABLE medical_records_requests
ADD COLUMN reminder_date DATE NULL AFTER date_received,
ADD INDEX idx_reminder_date (reminder_date);

-- Add comment
ALTER TABLE medical_records_requests
MODIFY COLUMN reminder_date DATE NULL COMMENT 'Reminder/follow-up date for this request';
