package com.contactmanager.service;

import com.contactmanager.dto.ContactRequest;
import com.contactmanager.dto.ContactResponse;
import com.contactmanager.entity.Contact;
import com.contactmanager.entity.ContactEmail;
import com.contactmanager.entity.ContactPhone;
import com.contactmanager.entity.User;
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
