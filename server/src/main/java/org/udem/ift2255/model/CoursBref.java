package org.udem.ift2255.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CoursBref {
    String code;
    int credits;

    public CoursBref(String code, int credits) {
        this.code = code;
        this.credits = credits;
    }


    public String toString() {
        return "CoursBref{" +
                "code='" + code + '\'' +
                ", credits=" + credits +
                '}';
    }
}

