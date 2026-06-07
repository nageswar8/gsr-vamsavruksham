CREATE DATABASE IF NOT EXISTS vamsavruksham CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE vamsavruksham;

CREATE TABLE IF NOT EXISTS applications (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  application_no VARCHAR(20) NOT NULL,
  mobile_no VARCHAR(10) NOT NULL,
  status ENUM('PENDING_PAYMENT', 'PAID', 'FAILED') NOT NULL DEFAULT 'PENDING_PAYMENT',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY applications_application_no_unique (application_no),
  KEY applications_mobile_no_idx (mobile_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS family_members (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  application_id INT UNSIGNED NOT NULL,
  member_uuid VARCHAR(64) NOT NULL,
  member_name VARCHAR(150) NOT NULL,
  age INT UNSIGNED NULL,
  gender VARCHAR(20) NOT NULL,
  status VARCHAR(100) NULL,
  relation_name VARCHAR(50) NOT NULL,
  generation_no INT UNSIGNED NOT NULL,
  linked_member_uuid VARCHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY family_members_application_member_unique (application_id, member_uuid),
  KEY family_members_application_id_idx (application_id),
  CONSTRAINT family_members_application_fk
    FOREIGN KEY (application_id) REFERENCES applications (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  application_id INT UNSIGNED NOT NULL,
  razorpay_order_id VARCHAR(100) NOT NULL,
  razorpay_payment_id VARCHAR(100) NULL,
  razorpay_signature VARCHAR(255) NULL,
  amount INT UNSIGNED NOT NULL,
  payment_status ENUM('CREATED', 'SUCCESS', 'FAILED') NOT NULL DEFAULT 'CREATED',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY payments_razorpay_order_unique (razorpay_order_id),
  KEY payments_application_id_idx (application_id),
  CONSTRAINT payments_application_fk
    FOREIGN KEY (application_id) REFERENCES applications (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
