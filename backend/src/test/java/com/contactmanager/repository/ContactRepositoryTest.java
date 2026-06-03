package com.contactmanager.repository;

import com.contactmanager.entity.Contact;
import com.contactmanager.entity.ContactEmail;
import com.contactmanager.entity.ContactPhone;
import com.contactmanager.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class ContactRepositoryTest {

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private UserRepository userRepository;

    private User user;
    private User otherUser;

    @BeforeEach
    void setUp() {
        contactRepository.deleteAll();
        userRepository.deleteAll();

        user = userRepository.save(User.builder()
                .firstName("Shayan")
                .lastName("Noorullah")
                .email("shayan@example.com")
                .password("encodedPassword")
                .build());

        otherUser = userRepository.save(User.builder()
                .firstName("Ali")
                .lastName("Khan")
                .email("ali@example.com")
                .password("encodedPassword")
                .build());

        // Contacts for user
        Contact c1 = Contact.builder()
                .firstName("John")
                .lastName("Doe")
                .title("Engineer")
                .user(user)
                .build();
        c1.setEmails(List.of(ContactEmail.builder().email("john@work.com").label("work").contact(c1).build()));
        c1.setPhones(List.of(ContactPhone.builder().phoneNumber("0300111").label("home").contact(c1).build()));
        contactRepository.save(c1);

        Contact c2 = Contact.builder()
                .firstName("Jane")
                .lastName("Smith")
                .title("Manager")
                .user(user)
                .build();
        contactRepository.save(c2);

        // Contact for otherUser (should be isolated)
        Contact c3 = Contact.builder()
                .firstName("Bob")
                .lastName("Johnson")
                .user(otherUser)
                .build();
        contactRepository.save(c3);
    }

    @Test
    void findByUserId_shouldReturnOnlyUserContacts() {
        Page<Contact> result = contactRepository.findByUserId(user.getId(), PageRequest.of(0, 10));

        assertThat(result.getTotalElements()).isEqualTo(2);
        assertThat(result.getContent()).extracting(Contact::getFirstName)
                .containsExactlyInAnyOrder("John", "Jane");
    }

    @Test
    void findByUserId_shouldNotReturnOtherUsersContacts() {
        Page<Contact> result = contactRepository.findByUserId(user.getId(), PageRequest.of(0, 10));

        assertThat(result.getContent()).extracting(Contact::getFirstName)
                .doesNotContain("Bob");
    }

    @Test
    void findByUserId_shouldSupportPagination() {
        Page<Contact> page0 = contactRepository.findByUserId(user.getId(), PageRequest.of(0, 1));
        Page<Contact> page1 = contactRepository.findByUserId(user.getId(), PageRequest.of(1, 1));

        assertThat(page0.getTotalPages()).isEqualTo(2);
        assertThat(page0.getContent()).hasSize(1);
        assertThat(page1.getContent()).hasSize(1);
    }

    @Test
    void searchByUserIdAndName_shouldFindByFirstName() {
        Page<Contact> result = contactRepository.searchByUserIdAndName(
                user.getId(), "john", PageRequest.of(0, 10));

        assertThat(result.getTotalElements()).isEqualTo(1);
        assertThat(result.getContent().get(0).getFirstName()).isEqualTo("John");
    }

    @Test
    void searchByUserIdAndName_shouldFindByLastName() {
        Page<Contact> result = contactRepository.searchByUserIdAndName(
                user.getId(), "smith", PageRequest.of(0, 10));

        assertThat(result.getTotalElements()).isEqualTo(1);
        assertThat(result.getContent().get(0).getLastName()).isEqualTo("Smith");
    }

    @Test
    void searchByUserIdAndName_shouldBeCaseInsensitive() {
        Page<Contact> result = contactRepository.searchByUserIdAndName(
                user.getId(), "JANE", PageRequest.of(0, 10));

        assertThat(result.getTotalElements()).isEqualTo(1);
        assertThat(result.getContent().get(0).getFirstName()).isEqualTo("Jane");
    }

    @Test
    void searchByUserIdAndName_shouldReturnEmpty_whenNoMatch() {
        Page<Contact> result = contactRepository.searchByUserIdAndName(
                user.getId(), "xyz123", PageRequest.of(0, 10));

        assertThat(result.getTotalElements()).isEqualTo(0);
    }

    @Test
    void searchByUserIdAndName_shouldNotReturnOtherUsersContacts() {
        Page<Contact> result = contactRepository.searchByUserIdAndName(
                user.getId(), "bob", PageRequest.of(0, 10));

        assertThat(result.getTotalElements()).isEqualTo(0);
    }

    @Test
    void save_shouldCascadeEmailsAndPhones() {
        Contact contact = contactRepository.findByUserId(user.getId(), PageRequest.of(0, 10))
                .getContent().stream()
                .filter(c -> c.getFirstName().equals("John"))
                .findFirst()
                .orElseThrow();

        assertThat(contact.getEmails()).hasSize(1);
        assertThat(contact.getEmails().get(0).getEmail()).isEqualTo("john@work.com");
        assertThat(contact.getPhones()).hasSize(1);
        assertThat(contact.getPhones().get(0).getPhoneNumber()).isEqualTo("0300111");
    }

    @Test
    void delete_shouldRemoveContact() {
        Page<Contact> before = contactRepository.findByUserId(user.getId(), PageRequest.of(0, 10));
        Contact toDelete = before.getContent().get(0);

        contactRepository.delete(toDelete);

        Page<Contact> after = contactRepository.findByUserId(user.getId(), PageRequest.of(0, 10));
        assertThat(after.getTotalElements()).isEqualTo(1);
    }
}
