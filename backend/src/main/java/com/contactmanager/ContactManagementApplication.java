package com.contactmanager;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@SpringBootApplication
public class ContactManagementApplication {

    private static final Logger logger = LoggerFactory.getLogger(ContactManagementApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(ContactManagementApplication.class, args);
        logger.info("Contact Management System started successfully");
    }
}
