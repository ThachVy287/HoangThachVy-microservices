package com.example.contract_service.controller;

import com.example.contract_service.service.EmailService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailService emailService;

    public AsyncDemoController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping("/order")
    public String createOrder() throws InterruptedException {

        System.out.println("Bat dau xu ly don hang");

        System.out.println(
                "Request Thread: " + Thread.currentThread().getName()
        );

        // Mo phong xu ly don hang trong 1 giay
        Thread.sleep(1000);

        System.out.println("Luu don hang thanh cong");

        // Goi Email dong bo
        emailService.sendEmail();

        System.out.println("Tra Response cho Client");

        return "Dat hang thanh cong";
    }
}
