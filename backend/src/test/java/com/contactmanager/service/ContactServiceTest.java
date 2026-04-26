package com.contactmanager.service;

import com.contactmanager.dto.ContactRequest;
import com.contactmanager.dto.ContactResponse;
import com.contactmanager.entity.Contact;
import com.contactmanager.entity.User;
import com.contactmanager.exception.ResourceNotFoundException;
import com.contactmanager.repository.ContactRepository;
import com.contactmanager.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ContactServiceTest {

    @Mock
    private ContactRepository contactRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ContactService contactService;

    private User testUser;
    private Contact testContact;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .email("john@example.com")
                .password("encoded_password")
                .build();

        testContact = Contact.builder()
                .id(1L)
                .firstName("Jane")
                .lastName("Smith")
                .title("Manager")
                .user(testUser)
                .emails(new ArrayList<>())
                .phones(new ArrayList<>())
                .build();
    }

    @Test
    void getContacts_noSearch_returnsPagedResults() {
        Page<Contact> page = new PageImpl<>(List.of(testContact));
        when(contactRepository.findByUserId(eq(1L), any(Pageable.class))).thenReturn(page);

        Page<ContactResponse> result = contactService.getContacts(1L, 0, 10, null);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        assertEquals("Jane", result.getContent().get(0).getFirstName());
        verify(contactRepository).findByUserId(eq(1L), any(Pageable.class));
    }

    @Test
    void getContacts_withSearch_callsSearchQuery() {
        Page<Contact> page = new PageImpl<>(List.of(testContact));
        when(contactRepository.searchByUserIdAndName(eq(1L), eq("jane"), any(Pageable.class))).thenReturn(page);

        Page<ContactResponse> result = contactService.getContacts(1L, 0, 10, "jane");

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        verify(contactRepository).searchByUserIdAndName(eq(1L), eq("jane"), any(Pageable.class));
    }

    @Test
    void getContactById_existingContact_returnsResponse() {
        when(contactRepository.findById(1L)).thenReturn(Optional.of(testContact));

        ContactResponse response = contactService.getContactById(1L, 1L);

        assertNotNull(response);
        assertEquals("Jane", response.getFirstName());
        assertEquals("Smith", response.getLastName());
    }

    @Test
    void getContactById_notFound_throwsException() {
        when(contactRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> contactService.getContactById(99L, 1L));
    }

    @Test
    void getContactById_wrongUser_throwsException() {
        when(contactRepository.findById(1L)).thenReturn(Optional.of(testContact));

        // userId 99L does not own this contact
        assertThrows(ResourceNotFoundException.class,
                () -> contactService.getContactById(1L, 99L));
    }

    @Test
    void createContact_validRequest_returnsResponse() {
        ContactRequest request = new ContactRequest();
        request.setFirstName("New");
        request.setLastName("Contact");
        request.setTitle("Engineer");

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(contactRepository.save(any(Contact.class))).thenAnswer(inv -> {
            Contact c = inv.getArgument(0);
            c = Contact.builder()
                    .id(2L)
                    .firstName(c.getFirstName())
                    .lastName(c.getLastName())
                    .title(c.getTitle())
                    .user(testUser)
                    .emails(new ArrayList<>())
                    .phones(new ArrayList<>())
                    .build();
            return c;
        });

        ContactResponse response = contactService.createContact(1L, request);

        assertNotNull(response);
        assertEquals("New", response.getFirstName());
        assertEquals("Contact", response.getLastName());
        verify(contactRepository).save(any(Contact.class));
    }

    @Test
    void createContact_userNotFound_throwsException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        ContactRequest request = new ContactRequest();
        request.setFirstName("Test");
        request.setLastName("User");

        assertThrows(ResourceNotFoundException.class,
                () -> contactService.createContact(99L, request));
    }

    @Test
    void deleteContact_validRequest_deletesContact() {
        when(contactRepository.findById(1L)).thenReturn(Optional.of(testContact));
        doNothing().when(contactRepository).delete(testContact);

        assertDoesNotThrow(() -> contactService.deleteContact(1L, 1L));
        verify(contactRepository).delete(testContact);
    }

    @Test
    void deleteContact_notFound_throwsException() {
        when(contactRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> contactService.deleteContact(99L, 1L));
    }
}
