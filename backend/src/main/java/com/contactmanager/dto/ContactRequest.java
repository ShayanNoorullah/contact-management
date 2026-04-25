package com.contactmanager.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class ContactRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    private String title;

    private List<EmailEntry> emails;

    private List<PhoneEntry> phones;

    @Data
    public static class EmailEntry {
        private String email;
        private String label; // work, personal, etc.
    }

    @Data
    public static class PhoneEntry {
        private String phoneNumber;
        private String label; // work, home, personal, etc.
    }
}
