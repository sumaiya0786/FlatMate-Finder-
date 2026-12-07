package com.flatmate.common.config;

import com.flatmate.profile.PhotoStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class WebConfig implements WebMvcConfigurer {

    private final PhotoStorageService photoStorage;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = photoStorage.root().toUri().toString();
        if (!location.endsWith("/")) {
            location += "/";
        }
        registry.addResourceHandler("/uploads/**").addResourceLocations(location).setCachePeriod(3600);
    }
}
