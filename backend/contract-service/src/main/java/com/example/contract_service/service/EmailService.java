package com.example.contract_service.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Async
    public void sendEmail() throws InterruptedException {
        System.out.println("Bat dau gui Email");

        System.out.println(
                "Email Thread: " + Thread.currentThread().getName()
        );

        // Mo phong gui Email trong 5 giay
        Thread.sleep(5000);

        System.out.println("Gui Email thanh cong");
    }
}