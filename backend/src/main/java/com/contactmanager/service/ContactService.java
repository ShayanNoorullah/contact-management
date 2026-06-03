package com.contactmanager.service;

import com.contactmanager.dto.ContactRequest;
import com.contactmanager.dto.ContactResponse;
import com.contactmanager.entity.Contact;
import com.contactmanager.entity.ContactEmail;
import com.contactmanager.entity.ContactPhone;
import com.contactmanager.entity.User;
import com.contactmanager.exception.BadRequestException;
import com.contactmanager.exception.ResourceNotFoundException;
import com.contactmanager.repository.ContactRepository;
import com.contactmanager.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ContactService {

    private static final Logger logger = LoggerFactory.getLogger(ContactService.class);

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private UserRepository userRepository;

    public Page<ContactResponse> getContacts(Long userId, int page, int size, String search) {
        logger.debug("Fetching contacts for user: {}, page: {}, size: {}, search: {}", userId, page, size, search);

        Pageable pageable = PageRequest.of(page, size, Sort.by("firstName").ascending());
        Page<Contact> contacts;

        if (search != null && !search.trim().isEmpty()) {
            contacts = contactRepository.searchByUserIdAndName(userId, search.trim(), pageable);
        } else {
            contacts = contactRepository.findByUserId(userId, pageable);
        }

        return contacts.map(this::mapToResponse);
    }

    public ContactResponse getContactById(Long contactId, Long userId) {
        logger.debug("Fetching contact id: {} for user: {}", contactId, userId);

        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact", contactId));

        if (!contact.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Contact", contactId);
        }

        return mapToResponse(contact);
    }

    @Transactional
    public ContactResponse createContact(Long userId, ContactRequest request) {
        logger.info("Creating new contact for user: {}", userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        Contact contact = Contact.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .title(request.getTitle())
                .user(user)
                .emails(new ArrayList<>())
                .phones(new ArrayList<>())
                .build();

        // map email entries
        if (request.getEmails() != null) {
            List<ContactEmail> emails = request.getEmails().stream()
                    .map(e -> ContactEmail.builder()
                            .email(e.getEmail())
                            .label(e.getLabel())
                            .contact(contact)
                            .build())
                    .collect(Collectors.toList());
            contact.getEmails().addAll(emails);
        }

        // map phone entries
        if (request.getPhones() != null) {
            List<ContactPhone> phones = request.getPhones().stream()
                    .map(p -> ContactPhone.builder()
                            .phoneNumber(p.getPhoneNumber())
                            .label(p.getLabel())
                            .contact(contact)
                            .build())
                    .collect(Collectors.toList());
            contact.getPhones().addAll(phones);
        }

        Contact saved = contactRepository.save(contact);
        logger.info("Contact created with id: {}", saved.getId());
        return mapToResponse(saved);
    }

    @Transactional
    public ContactResponse updateContact(Long contactId, Long userId, ContactRequest request) {
        logger.info("Updating contact id: {} for user: {}", contactId, userId);

        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact", contactId));

        if (!contact.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Contact", contactId);
        }

        contact.setFirstName(request.getFirstName());
        contact.setLastName(request.getLastName());
        contact.setTitle(request.getTitle());

        // replace emails
        contact.getEmails().clear();
        if (request.getEmails() != null) {
            request.getEmails().forEach(e -> contact.getEmails().add(
                    ContactEmail.builder()
                            .email(e.getEmail())
                            .label(e.getLabel())
                            .contact(contact)
                            .build()
            ));
        }

        // replace phones
        contact.getPhones().clear();
        if (request.getPhones() != null) {
            request.getPhones().forEach(p -> contact.getPhones().add(
                    ContactPhone.builder()
                            .phoneNumber(p.getPhoneNumber())
                            .label(p.getLabel())
                            .contact(contact)
                            .build()
            ));
        }

        Contact saved = contactRepository.save(contact);
        logger.info("Contact updated successfully: {}", saved.getId());
        return mapToResponse(saved);
    }

    @Transactional
    public void deleteContact(Long contactId, Long userId) {
        logger.info("Deleting contact id: {} for user: {}", contactId, userId);

        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact", contactId));

        if (!contact.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Contact", contactId);
        }

        contactRepository.delete(contact);
        logger.info("Contact deleted: {}", contactId);
    }

    // ─── Export ───────────────────────────────────────────────────────────────

    public byte[] exportContactsToCsv(Long userId) {
        logger.info("Exporting contacts for user: {}", userId);

        List<Contact> contacts = contactRepository.findByUserId(userId, PageRequest.of(0, Integer.MAX_VALUE,
                Sort.by("firstName").ascending())).getContent();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             PrintWriter writer = new PrintWriter(baos)) {

            // Header
            writer.println("firstName,lastName,title,email1Label,email1,email2Label,email2,phone1Label,phone1,phone2Label,phone2");

            for (Contact c : contacts) {
                List<ContactEmail> emails = c.getEmails();
                List<ContactPhone> phones = c.getPhones();

                String e1Label = emails.size() > 0 ? csvEscape(emails.get(0).getLabel()) : "";
                String e1      = emails.size() > 0 ? csvEscape(emails.get(0).getEmail()) : "";
                String e2Label = emails.size() > 1 ? csvEscape(emails.get(1).getLabel()) : "";
                String e2      = emails.size() > 1 ? csvEscape(emails.get(1).getEmail()) : "";

                String p1Label = phones.size() > 0 ? csvEscape(phones.get(0).getLabel()) : "";
                String p1      = phones.size() > 0 ? csvEscape(phones.get(0).getPhoneNumber()) : "";
                String p2Label = phones.size() > 1 ? csvEscape(phones.get(1).getLabel()) : "";
                String p2      = phones.size() > 1 ? csvEscape(phones.get(1).getPhoneNumber()) : "";

                writer.printf("%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s%n",
                        csvEscape(c.getFirstName()), csvEscape(c.getLastName()), csvEscape(c.getTitle()),
                        e1Label, e1, e2Label, e2,
                        p1Label, p1, p2Label, p2);
            }

            writer.flush();
            logger.info("Exported {} contacts to CSV", contacts.size());
            return baos.toByteArray();

        } catch (IOException e) {
            logger.error("Failed to export contacts: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate CSV export", e);
        }
    }

    // ─── Import ───────────────────────────────────────────────────────────────

    @Transactional
    public int importContactsFromCsv(Long userId, MultipartFile file) {
        logger.info("Importing contacts from CSV for user: {}", userId);

        if (file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        int importedCount = 0;

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String line;
            boolean firstLine = true;

            while ((line = reader.readLine()) != null) {
                if (firstLine) { firstLine = false; continue; } // skip header
                if (line.trim().isEmpty()) continue;

                String[] cols = line.split(",", -1);
                if (cols.length < 3) continue;

                String firstName = cols[0].trim();
                String lastName  = cols[1].trim();
                if (firstName.isEmpty() || lastName.isEmpty()) continue;

                String title = cols.length > 2 ? cols[2].trim() : null;

                Contact contact = Contact.builder()
                        .firstName(firstName)
                        .lastName(lastName)
                        .title(title.isEmpty() ? null : title)
                        .user(user)
                        .emails(new ArrayList<>())
                        .phones(new ArrayList<>())
                        .build();

                // email1
                if (cols.length > 5 && !cols[4].trim().isEmpty()) {
                    contact.getEmails().add(ContactEmail.builder()
                            .label(cols[3].trim().isEmpty() ? "work" : cols[3].trim())
                            .email(cols[4].trim())
                            .contact(contact)
                            .build());
                }
                // email2
                if (cols.length > 7 && !cols[6].trim().isEmpty()) {
                    contact.getEmails().add(ContactEmail.builder()
                            .label(cols[5].trim().isEmpty() ? "personal" : cols[5].trim())
                            .email(cols[6].trim())
                            .contact(contact)
                            .build());
                }
                // phone1
                if (cols.length > 9 && !cols[8].trim().isEmpty()) {
                    contact.getPhones().add(ContactPhone.builder()
                            .label(cols[7].trim().isEmpty() ? "work" : cols[7].trim())
                            .phoneNumber(cols[8].trim())
                            .contact(contact)
                            .build());
                }
                // phone2
                if (cols.length > 11 && !cols[10].trim().isEmpty()) {
                    contact.getPhones().add(ContactPhone.builder()
                            .label(cols[9].trim().isEmpty() ? "home" : cols[9].trim())
                            .phoneNumber(cols[10].trim())
                            .contact(contact)
                            .build());
                }

                contactRepository.save(contact);
                importedCount++;
            }

        } catch (IOException e) {
            logger.error("Failed to import contacts: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to read CSV file", e);
        }

        logger.info("Imported {} contacts for user: {}", importedCount, userId);
        return importedCount;
    }

    private String csvEscape(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    private ContactResponse mapToResponse(Contact contact) {
        List<ContactResponse.EmailEntry> emails = contact.getEmails().stream()
                .map(e -> ContactResponse.EmailEntry.builder()
                        .id(e.getId())
                        .email(e.getEmail())
                        .label(e.getLabel())
                        .build())
                .collect(Collectors.toList());

        List<ContactResponse.PhoneEntry> phones = contact.getPhones().stream()
                .map(p -> ContactResponse.PhoneEntry.builder()
                        .id(p.getId())
                        .phoneNumber(p.getPhoneNumber())
                        .label(p.getLabel())
                        .build())
                .collect(Collectors.toList());

        return ContactResponse.builder()
                .id(contact.getId())
                .firstName(contact.getFirstName())
                .lastName(contact.getLastName())
                .title(contact.getTitle())
                .emails(emails)
                .phones(phones)
                .createdAt(contact.getCreatedAt())
                .updatedAt(contact.getUpdatedAt())
                .build();
    }
}
